# Báo Cáo Đánh Giá & Đề Xuất Kỹ Thuật: 8386 Version 2.0 Big Update

Tài liệu này đánh giá tính khả thi và đề xuất phương án triển khai cho các yêu cầu nâng cấp của phiên bản 8386 v2.0.

---

## 1. Hệ Thống Dynamic Design System (Đổi màu, Font tại Runtime)

> [!TIP]
> Sử dụng trực tiếp tính năng **CSS Custom Properties (CSS Variables)** gốc của trình duyệt kết hợp với **Tailwind CSS v4** để thay đổi theme thời gian thực mà không cần thêm thư viện JS-in-CSS phức tạp (như styled-components) giúp tối ưu hiệu năng tối đa.

### Tính Khả Thi: 100% Khả Thi
Tailwind CSS v4 sử dụng mô hình thiết kế **CSS-first** (cấu hình trong block `@theme` của file `index.css`). Hệ thống tự động map các thuộc tính này thành các CSS variable dạng `--color-*`.

### Giải Pháp Triển Khai
1. **Khai báo Token dạng Variable**:
   Thay vì fix cứng mã Hex trong `@theme`, ta liên kết chúng với các CSS Variable mặc định ở `:root`:
   ```css
   :root {
     --primary-color: #1b2831;
     --font-family: 'FZ Poppins', sans-serif;
   }

   @theme {
     --color-black-primary: var(--primary-color);
     --font-primary: var(--font-family);
   }
   ```

2. **Thay đổi Runtime bằng Javascript**:
   Khi nhận cấu hình theme từ API hoặc cấu hình hệ thống, chỉ cần ghi đè giá trị CSS Variable trực tiếp lên thẻ `:root`:
   ```typescript
   // Thay đổi màu chủ đạo
   document.documentElement.style.setProperty('--primary-color', '#ffda1a');

   // Thay đổi font chữ động (nếu load từ font-face bên ngoài)
   const dynamicFont = new FontFace('CustomFont', 'url(https://domain.com/font.woff2)');
   await dynamicFont.load();
   document.fonts.add(dynamicFont);
   document.documentElement.style.setProperty('--font-family', "'CustomFont', sans-serif");
   ```

3. **Thay đổi bằng Class Theme**:
   Định nghĩa các bộ theme tĩnh trong file CSS và toggle class ở body:
   ```css
   .theme-retro {
     --primary-color: #ff9225;
     --font-family: 'Space Mono', monospace;
   }
   ```
   ```typescript
   document.body.classList.add('theme-retro');
   ```

---

## 2. Tích Hợp Sub-module của Bên Thứ Ba & Chia Sẻ Tài Nguyên

### Tính Khả Thi: 100% Khả Thi
Để nhúng mã nguồn của đối tác và chia sẻ tài nguyên (User info, token, navigation, common UI, Native bridge), có 2 mô hình kiến trúc chính:

```mermaid
graph TD
    subgraph Option_A ["Mô hình Monorepo (Git Submodule)"]
        HostAppA["Host App Shell"] -->|Build-time import| SubmoduleA["Sub-module Repo"]
        HostAppA -->|Provide Props/Context| SubmoduleA
    end
    subgraph Option_B ["Mô hình Module Federation (Micro-frontends)"]
        HostAppB["Host App Shell (Runtime Host)"] -.->|Lazy load bundle| SubmoduleB["Sub-module Remote Server"]
        HostAppB -->|Expose Window SDK| SubmoduleB
    end
```

### So Sánh Phương Án Triển Khai

| Tiêu chí | Phương án A: Monorepo & Git Submodule (Khuyên dùng) | Phương án B: Module Federation (Micro-frontends) |
| :--- | :--- | :--- |
| **Cách thức hoạt động** | Tích hợp code của bên thứ ba dưới dạng submodule. Compile chung thành một bundle duy nhất tại thời điểm Build-time. | Load mã nguồn của bên thứ ba từ một URL độc lập tại thời điểm Runtime. |
| **Chia sẻ State & Auth** | Import trực tiếp Store (Zustand) hoặc truyền qua React Context/Props thông thường. | Chia sẻ qua biến toàn cục `window` hoặc một shared SDK script được load trước. |
| **Định tuyến (Navigation)** | Sử dụng chung React Router 7. Truyền trực tiếp hook `navigate` hoặc shared helper. | Khó đồng bộ router. Phải dùng Event Bus (`window.dispatchEvent`) hoặc SDK callback để ra lệnh chuyển trang. |
| **Triển khai & Deploy** | **Đơn giản**. Đảm bảo code chạy ổn định vì được kiểm duyệt lúc build. Host phải build lại khi submodule cập nhật. | **Phức tạp**. Submodule có thể tự động deploy tính năng mới mà Host không cần build lại. Rủi ro lỗi runtime cao hơn. |

> [!IMPORTANT]
> **Quy chuẩn đề xuất:**
> Nên lựa chọn **Phương án A (Monorepo & Git Submodule)** để kiểm soát bảo mật và hiệu năng.
> Thiết lập một **Shared SDK Interface** làm cầu nối:
> ```typescript
> // Định nghĩa contract chung trên `window` hoặc context để submodule sử dụng
> window.SmartFinanceSDK = {
>   getUserInfo: () => useAuthStore.getState().user,
>   getAccessToken: () => getAccessToken(),
>   navigate: (path) => customNavigate(path),
>   callNative: (action, params) => nativeBridge.call(action, params),
> };
> ```

---

## 3. Đánh Giá Speech to Text trên WebView (Beerich)

> [!WARNING]
> **Rủi ro lớn khi chạy Speech to Text trực tiếp qua API Web của WebView:**
> 1. **Quyền Microphone**: iOS WKWebView và Android WebView chặn quyền truy cập mic mặc định. App native phải viết code xử lý bypass permission request phức tạp.
> 2. **Độ tương thích thiết bị**: Web Speech API (`SpeechRecognition`) không hoạt động ổn định trên các phiên bản WebView cũ của Android và iOS.
> 3. **Chất lượng nhận diện**: Phụ thuộc vào bộ Engine của trình duyệt (Google TTS hoặc Apple Speech). Nhận diện tiếng Việt dễ bị sai lệch khi môi trường ồn.

### Giải Pháp Bulletproof (Native Bridge + API Cloud)
Để đảm bảo hoạt động ổn định 100% giống Beerich và các ứng dụng ngân hàng khác:

1. **Native Record**: WebView gửi yêu cầu ghi âm xuống Native qua Bridge.
2. **Native Handle**: App Native kích hoạt thu âm bằng code native (nơi quản lý quyền mic tốt nhất), hiển thị UI sóng âm nếu cần.
3. **STT Cloud Engine**: Sau khi kết thúc thu âm, Native gửi file âm thanh lên server (hoặc sử dụng dịch vụ Cloud STT chất lượng cao như OpenAI Whisper, Google Speech API) để chuyển thành văn bản.
4. **Callback**: Native trả chuỗi text hoàn chỉnh về cho WebView qua callback:
   ```typescript
   // WebView kích hoạt ghi âm
   window.AndroidBridge.startVoiceRecognition();

   // Native trả kết quả về WebView
   window.onSpeechToTextResult = (text: string) => {
     chatStore.getState().sendMessage(text);
   };
   ```

---

## 4. Tích Hợp Tạo Chart & Table Trong Khung Chat AI

### Tính Khả Thi: 100% Khả Thi
Dự án hiện đã cài đặt sẵn `react-markdown` (line 55), `react-chartjs-2` (line 46) và `chart.js` (line 33) trong `package.json`. Ta có thể tận dụng ngay mà không cần cài đặt thêm thư viện.

### Luồng Hoạt Động
1. **Prompting (System Message)**:
   Yêu cầu AI trả về định dạng chuẩn khi muốn hiển thị biểu đồ/bảng:
   - Đối với bảng: Sử dụng cú pháp **Markdown Table** chuẩn.
   - Đối với biểu đồ: Sử dụng code block kèm tag `json-chart`:
     ```json
     ```json-chart
     {
       "type": "bar",
       "data": {
         "labels": ["Tháng 1", "Tháng 2", "Tháng 3"],
         "datasets": [{"label": "Chi tiêu", "data": [12, 19, 3]}]
       }
     }
     ```
     ```

2. **Custom Renderers trong `react-markdown`**:
   Bắt sự kiện render code block có tag `json-chart` để render component biểu đồ thay vì text thô:
   ```typescript
   import { Bar } from 'react-chartjs-2';
   import ReactMarkdown from 'react-markdown';

   const renderers = {
     code: ({ className, children }) => {
       if (className === 'language-json-chart') {
         try {
           const chartData = JSON.parse(children);
           return <Bar data={chartData.data} options={chartData.options} />;
         } catch (e) {
           return <pre>Lỗi định dạng biểu đồ</pre>;
         }
       }
       return <code className={className}>{children}</code>;
     }
   };

   // Sử dụng trong UI Chat
   <ReactMarkdown components={renderers}>{aiResponseText}</ReactMarkdown>;
   ```

---

## 5. Đề Xuất Phương Án Triển Khai Base & Tech Stack Mới (2.0)

> [!NOTE]
> Dự án hiện tại đang sở hữu một Tech Stack rất hiện đại (Vite 6, React 19, Tailwind CSS v4, Zustand 5, React Query 5). Phương án nâng cấp tốt nhất là **giữ nguyên Core Tech Stack** và tái cấu trúc dự án dưới dạng **Monorepo** để phục vụ việc chia sẻ module.

### Cấu Trúc Monorepo (Yarn Workspaces & Turborepo)

```
8386-monorepo/
├── package.json
├── turbo.json
├── apps/
│   └── host-app/               # App chính (Smart Finance Shell)
│       ├── package.json
│       └── src/
├── packages/
│   ├── design-system/          # Tailwind v4 theme, Shared UI Components (Button, Input...)
│   │   ├── package.json
│   │   └── src/
│   ├── native-bridge/          # SDK bọc toàn bộ các hàm gọi App Native
│   │   ├── package.json
│   │   └── src/
│   └── shared-core/            # Auth state, Axios instances, WS STOMP managers
│       ├── package.json
│       └── src/
└── submodules/                 # Thư mục chứa các repository đối tác nhúng vào (Git Submodules)
    └── partner-miniapp/
        ├── package.json
        └── src/
```

### Chi Tiết Tech Stack v2.0 Đề Xuất

1. **Framework Core**: **Vite 6** + **React 19** + **TypeScript 5.7** (Giữ nguyên - cấu hình gọn nhẹ, tốc độ build nhanh nhất cho ứng dụng dạng SPA nhúng WebView).
2. **Styling**: **Tailwind CSS v4** (Loại bỏ cấu hình JS, quản lý tập trung CSS-first tokens trong package `design-system`).
3. **State Management**:
   - Client State: **Zustand 5** (Nhẹ, không bị overload re-render khi sử dụng Selector đúng chuẩn).
   - Server Cache: **React Query v5** (Đồng bộ hóa dữ liệu API, tự động retry, cache và invalidate thông minh).
4. **WebSocket**: **@stomp/stompjs** với cơ chế **Message Queueing** đã xây dựng sẵn (lưu trữ tin nhắn tạm thời khi mất mạng và tự động flush khi online trở lại).
5. **Đồng bộ Router**: **React Router Dom v7** (Cơ chế routing gọn gàng, hỗ trợ lazy-loading module mượt mà).
