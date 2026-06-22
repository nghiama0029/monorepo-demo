# Tầm Nhìn Kỹ Thuật & Hướng Dẫn Vận Hành 8386 Monorepo v2.0

---

## 📂 Sơ Đồ Cấu Trúc Thư Mục Dự Án (Work Tree)

Dưới đây là cấu trúc chi tiết của Monorepo 2.0:

```
8386-monorepo/
├── package.json               # Cấu hình Yarn Workspaces gốc và dependencies dev chung
├── turbo.json                 # Cấu hình build pipeline của Turborepo v2
├── tsconfig.json              # Cấu hình TypeScript cơ sở toàn dự án
├── partner-integration.md     # Tài liệu hướng dẫn đối tác nhúng ứng dụng (Compile/Run-time)
├── apps/
│   └── host-app/              # Ứng dụng Shell (Smart Finance App chính)
│       ├── index.html         # Template HTML chính của SPA
│       ├── package.json       # Dependencies riêng của host-app
│       ├── tsconfig.json      # Cấu hình TypeScript cho host-app với alias path mappings
│       ├── vite.config.ts     # Cấu hình Vite 6 kích hoạt preserveSymlinks để dev không cần build package
│       └── src/
│           ├── main.tsx       # Điểm khởi chạy React 19 và import CSS design-system
│           └── App.tsx        # Cổng giao diện chính, demo theme động, chat AI, chart & native bridge
├── packages/
│   ├── design-system/         # Quản lý giao diện, màu sắc, font chữ tập trung
│   │   ├── package.json       # Chứa các dependencies hỗ trợ CSS (clsx, tailwind-merge, tailwindcss)
│   │   └── src/
│   │       ├── index.css      # Trái tim Tailwind CSS v4 liên kết CSS variables để đổi theme động
│   │       ├── index.ts       # Điểm xuất khẩu các component UI, style helpers, themes
│   │       ├── components/    # Chứa UI Components nguyên tử dùng chung (Button, Modal...)
│   │       └── constants/     # Chứa các theme tokens, bảng màu sắc định trước (theme.ts)
│   ├── native-bridge/         # SDK bọc kết nối WebView với iOS/Android Native
│   │   ├── package.json
│   │   └── src/
│   │       ├── index.ts       # Wrapper chính cho native bridge và voice recognition
│   │       └── constants/     # Các định danh action gửi nhận tin xuống Native (actions.ts)
│   └── shared-core/           # Quản lý phiên đăng nhập và giao tiếp mạng dùng chung
│       ├── package.json       # Thư viện mạng (axios) và quản lý state (zustand)
│       └── src/
│           ├── index.ts       # Export các core store và network client
│           ├── utils/         # Chứa hàm format tiền tệ, xử lý ngày tháng dùng chung (format.ts)
│           └── constants/     # Chứa mã lỗi API, cấu hình network chung (api.ts)
└── submodules/                # Thư mục chứa mã nguồn các Git Submodule đối tác
    └── partner-miniapp/       # Thư mục mẫu ứng dụng đối tác nhúng lúc build-time
```

### Giải thích chức năng từng thư mục:

1. **`apps/host-app`**: 
   * **Chức năng**: Ứng dụng Webview chính (Shell App).
   * **Nhiệm vụ**: Đóng vai trò là frame chính khởi chạy, quản lý Router, thanh công cụ điều hướng, và khung chat AI chính. Nó tải các package dùng chung và hiển thị các submodule đối tác.
2. **`packages/design-system`**: 
   * **Chức năng**: Hệ thống thiết kế dùng chung.
   * **Nhiệm vụ**: Chứa toàn bộ CSS-first tokens và style của dự án. Lên v2.0, nó cung cấp cơ chế đổi màu sắc và font chữ động trên toàn ứng dụng bằng cách ghi đè CSS variables tại runtime.
3. **`packages/native-bridge`**:
   * **Chức năng**: Cổng giao tiếp với App di động Native.
   * **Nhiệm vụ**: Bọc các hàm giao tiếp không đồng bộ (gọi camera quét QR, GPS, ghi âm Speech-to-Text) xuống ứng dụng iOS/Android thông qua Message Handler của WebView.
4. **`packages/shared-core`**:
   * **Chức năng**: Logic nghiệp vụ và trạng thái dùng chung.
   * **Nhiệm vụ**: Quản lý Token của User, thông tin tài khoản qua Zustand, và cung cấp Axios client tự động đính kèm Token khi gọi API. Đồng thời phơi bày (expose) SDK lên `window` để submodule đọc được thông tin session.
5. **`submodules/`**:
   * **Chức năng**: Chứa các dự án đối tác.
   * **Nhiệm vụ**: Nơi chứa Git Submodules của bên thứ ba để biên dịch chung lúc Build-time, giúp đối tác sử dụng trực tiếp các dịch vụ và style của Host App.

---

## 1. Approach & Reasoning (Cách tiếp cận & Lý do)

Khi bắt đầu nâng cấp 8386 lên v2.0, mục tiêu không chỉ là "viết thêm code", mà là **tái định hình cấu trúc** để giải quyết 3 bài toán lớn:
1. Cho đối tác nhúng ứng dụng (submodule) mà không phá vỡ code của mình.
2. Đổi màu sắc, font chữ trực tiếp mà không cần sửa file CSS rồi build lại.
3. Chat AI sinh biểu đồ/bảng và hỗ trợ Speech-to-Text mượt như app Native.

**Điểm xuất phát:**
Mình chọn mô hình **Monorepo sử dụng Yarn Workspaces và Turborepo**. 
* Hãy tưởng tượng dự án cũ giống như một ngôi nhà cấp bốn biệt lập. Khi bạn muốn mở rộng (thêm submodule bên thứ ba), bạn phải đập tường hoặc xây đè lên rất lộn xộn. 
* Monorepo giống như một **khu căn hộ cao cấp (Condo)**. Nó có một sảnh chung (Root), các căn hộ độc lập (`apps/host-app`, `submodules/partner-miniapp`) nhưng dùng chung hệ thống điện nước, thang máy (`packages/design-system`, `@8386/shared-core`, `@8386/native-bridge`).

Mình đã chọn giải pháp **Live Symlink** cho các package nội bộ. Nghĩa là Host App và các submodule sẽ đọc trực tiếp file nguồn TypeScript (`.ts`/`.tsx`) của các package dùng chung. Khi bạn lưu file ở package `@8386/design-system`, màn hình trình duyệt của app shell sẽ hot-reload tức thì. Không cần build trung gian, cực kỳ sướng khi code!

---

## 2. Roads Not Taken (Những con đường đã tránh)

Hiểu được tại sao một giải pháp bị loại bỏ đôi khi còn quan trọng hơn là việc biết tại sao giải pháp hiện tại được chọn:

* **Bỏ qua Web Speech API trực tiếp trên WebView (Cho Speech-to-Text):**
  Lúc đầu, nhiều người sẽ nghĩ: *"Ủa, sao không dùng luôn `webkitSpeechRecognition` của trình duyệt cho tiện, viết chi Native Bridge cho mệt?"*. 
  Thực tế phũ phàng là trên môi trường WebView của iOS (WKWebView) và Android, quyền truy cập microphone hoạt động cực kỳ phập phù. WebView của iOS thường chặn mic do cơ chế bảo mật sandbox. WebView Android thì bắt native code phải override hàm cấp quyền rất lằng nhằng. 
  Vì vậy, mình đã chọn đường **Native Bridge**: Hãy để app iOS/Android Native lo phần thu âm (nơi quản lý quyền mic tốt nhất) rồi đẩy file/text về cho WebView qua callback. Đây là cách làm "bảo hiểm 100%" mà các app lớn như MoMo, Beerich đang dùng.

* **Bỏ qua Pre-compiled Packages (tsup/vite build cho packages):**
  Lựa chọn biên dịch các packages thành file JS (`dist/`) trước khi import vào host app đã bị loại bỏ. Nếu đi đường này, mỗi khi chỉnh sửa một class CSS hay một hàm Axios, developer sẽ phải chạy tiến trình watch nền (`tsup --watch`) cho từng package. Nó ngốn RAM, nóng máy và làm tăng độ trễ phản hồi (Friction). Live Symlink giải quyết triệt để chuyện này.

---

## 3. How Things Connect (Mọi thứ liên kết ra sao?)

Hệ thống v2.0 hoạt động như một cỗ máy có 5 bánh răng kết khớp với nhau:

```mermaid
graph TD
    Host["apps/host-app (Vite Shell)"] -->|Đồng bộ UI| DS["packages/design-system"]
    Partner["submodules/partner-miniapp (Partner App)"] -->|Đồng bộ UI| DS
    
    Host -->|Giao tiếp App Native| Bridge["packages/native-bridge"]
    Partner -->|Giao tiếp App Native| Bridge
    
    Host -->|Đọc Session & Axios| Core["packages/shared-core"]
    Partner -->|Đọc Session & Axios| Core
```

* **Trái tim - `shared-core`**: Quản lý session của user thông qua một Zustand Store duy nhất. Khi user login ở app chính, token được lưu vào đây. Nó đồng thời tạo ra Axios Instance cấu hình sẵn interceptor để đính kèm Token này vào mọi request của cả host lẫn submodule.
* **Gương mặt - `design-system`**: Khai báo Tailwind CSS v4. Nó liên kết các class utility (`bg-black-primary`) với các CSS variables thực tế (`--color-black-primary-val`). Khi runtime thay đổi màu, CSS variables đổi, toàn bộ giao diện của cả host lẫn submodule đồng loạt đổi theo.
* **Cánh tay - `native-bridge`**: Đóng vai trò cổng giao tiếp duy nhất xuống App Native. Dù submodule có chạy ở iframe hay folder riêng, chỉ cần gọi `callNative('action')` là thông điệp được chuyển xuống iOS/Android chuẩn xác.

---

## 4. Tools & Methods (Công cụ & Phương pháp)

* **Vite 6 + React 19**: Lựa chọn nhẹ nhàng nhất cho các ứng dụng chạy trong WebView. Không dùng Next.js vì chúng ta không cần SSR (Server Side Rendering), ứng dụng nhúng chạy offline/hybrid cần tốc độ tải bundle tĩnh nhanh nhất có thể.
* **Zustand 5**: Thay vì Redux Boilerplate rườm rà hay React Context gây re-render diện rộng. Với Zustand, ta ép dev sử dụng **Selectors** (`useAuthStore(state => state.token)`) để component chỉ render khi đúng trường dữ liệu đó thay đổi.
* **CSS Custom Properties (Native)**: Thay vì các thư viện CSS-in-JS (như styled-components) làm tăng kích thước bundle và giảm hiệu năng render trên thiết bị di động cấu hình yếu.

---

## 5. Tradeoffs (Sự đánh đổi)

Làm kiến trúc sư phần mềm là chấp nhận đánh đổi:

* **Sự phụ thuộc cấu hình (Host Compiler Dependency)**:
  Vì dùng phương pháp Live Symlink (không compile package trước), ta tiết kiệm được thời gian dev, nhưng bù lại, **mọi Host App** sử dụng các package này buộc phải có cấu hình compiler (Vite + PostCSS) giống hệt nhau để có thể hiểu được code TSX và Tailwind v4 thô. Submodule của đối tác nếu nhúng trực tiếp cũng phải tuân thủ chuẩn build này.
* **Rủi ro rò rỉ Token (Security Scope)**:
  Do submodule của đối tác và host app dùng chung `window.SmartFinanceSDK` để lấy Token, đối tác có thể đọc được token của user. 
  *Biện pháp giảm thiểu:* Chúng ta phải có cơ chế sandbox hoặc chỉ nhúng các submodule từ đối tác đáng tin cậy. Nếu đối tác không tin cậy hoàn toàn, ta phải bọc họ trong `iframe` và giao tiếp qua `postMessage` có filter origin chặt chẽ thay vì nhúng code trực tiếp.

---

## 6. Mistakes & Dead Ends (Lỗi thường gặp & Cách xử lý)

Trong quá trình khởi tạo cấu trúc monorepo này, có một số điểm rất dễ "ăn hành":

* **Lỗi Symlink Loop trong IDE**:
  Một số IDE cũ hoặc VS Code không nhận diện được đường dẫn thực của file TS khi click "Go to Definition" (nó nhảy vào `node_modules` thay vì file gốc trong `packages/`).
  *Cách khắc phục:* Đã bổ sung cấu hình `compilerOptions.paths` chi tiết trong `tsconfig.json` của từng app con để định hướng IDE trỏ thẳng về `../../packages/...`.
* **Lỗi Tailwind v4 không quét được class trong Package**:
  Khi viết component UI ở package `design-system`, host app import vào nhưng giao diện bị mất CSS (không nhận class Tailwind).
  *Nguyên nhân:* Mặc định Tailwind v4 chỉ quét các file trong thư mục của app hiện tại.
  *Cách khắc phục:* Cấu hình Vite trỏ đúng thư mục hoặc import trực tiếp file CSS nguồn `@8386/design-system/src/index.css` ngay đầu file `main.tsx` của app để Tailwind xử lý trọn gói.

---

## 7. Future Pitfalls (Cạm bẫy tương lai)

* **Tránh cài trùng phiên bản thư viện (Dependency Drift)**:
  Khi cài thêm thư viện mới (ví dụ: `lodash` hay `lucide-react`), dev mới thường quen tay chạy `yarn add` ở thư mục con của app/package đó. Điều này dễ dẫn đến việc app con dùng lodash `4.18` còn package dùng lodash `4.17`, gây phình to bundle.
  *Lời khuyên:* Hãy dùng tính năng quản lý tập trung của Yarn. Cài dependency dùng chung tại root: `yarn add -W -D <thư-viện>` hoặc chỉ định rõ workspace: `yarn workspace @8386/shared-core add <thư-viện>`.
* **Quản lý Vòng đời State trên WebSocket**:
  Khi token được refresh, kết nối WebSocket cũ phải được đóng và thiết lập lại với token mới. Nếu viết code không khéo, socket cũ vẫn chạy ngầm gây rò rỉ bộ nhớ (memory leak) và spam log lỗi 401 trên server.

---

## 8. Expert vs Beginner (Góc nhìn Chuyên gia)

| Beginner làm | Chuyên gia làm |
| :--- | :--- |
| Destructure store: `const { token, userInfo } = useAuthStore()` gây re-render component mỗi khi bất kỳ trường nào trong store thay đổi. | Viết selector rõ ràng: `const token = useAuthStore(s => s.token)` để kiểm soát chính xác số lần render. |
| Hardcode mã hex trong css: `text-[#ffe148]` khiến việc đổi theme sau này cực kỳ tăm tối. | Sử dụng biến Tailwind đã map với CSS variables: `text-yellow-primary` để đổi giao diện tức thì qua JS. |
| Sử dụng `window.location` để chuyển trang từ submodule, làm reload lại toàn bộ WebView (mất state). | Inject hàm `navigate` từ React Router vào SDK chung để submodule chuyển trang mượt mà không load lại trang. |

---

## 9. Transferable Lessons (Bài học áp dụng rộng rãi)

1. **Thiết kế API hướng Contract**: 
   Khi làm việc với bên thứ ba, đừng bao giờ đưa trực tiếp code lõi của mình cho họ. Hãy thiết kế một lớp giao tiếp trung gian (Interface / SDK Bridge) làm hợp đồng cam kết. Dù code bên trong của mình có refactor 100 lần, chỉ cần giữ nguyên đầu ra SDK, ứng dụng của đối tác vẫn chạy bình thường.
2. **Ưu tiên Native Platform hơn Thư viện**:
   Thay vì lôi kéo thêm các thư viện JS nặng nề để giải quyết đổi màu động hay định vị, hãy tận dụng tối đa CSS variables và API gốc của WebView/Native OS. Code ít đi là code sạch nhất (Đúng tinh thần "Lazy Senior Developer").

---

## 10. Nguyên Tắc Phát Triển Component, Utils & Constant

Để giữ code sạch sẽ, tránh cài đặt trùng lặp và xung đột, vui lòng tuân thủ các vị trí phát triển mã nguồn sau:

### A. Quy tắc đặt Component (UI & Logic):
* **Component UI Nguyên Tử (Atomic Components)**:
  * *Vị trí*: `packages/design-system/src/components/`
  * *Ví dụ*: `Button.tsx`, `Modal.tsx`, `TextField.tsx`, `Switch.tsx`.
  * *Đặc điểm*: Không gắn với bất kỳ logic API hay business nào, chỉ nhận style props và callback tương tác.
* **Component Nghiệp Vụ (Business Components)**:
  * *Vị trí*: `apps/host-app/src/components/` (hoặc thư mục tương ứng trong app của đối tác).
  * *Ví dụ*: `ChatFeed.tsx`, `TransactionHistoryTable.tsx`, `PartnerIframe.tsx`.
  * *Đặc điểm*: Chứa logic gọi API, kết nối với Zustand store, hoặc tích hợp trực tiếp luồng đi nghiệp vụ (business flow).

### B. Quy tắc đặt Utils (Hàm Tiện Ích):
* **Utils Định Dạng và Logic Nghiệp Vụ**:
  * *Vị trí*: `packages/shared-core/src/utils/`
  * *Ví dụ*: `formatVND(value)` (định dạng tiền tệ), `formatDate(date)` (định dạng ngày tháng), `parseJwt(token)`...
  * *Đặc điểm*: Các hàm thuần túy (pure functions) xử lý dữ liệu và có thể được sử dụng lại bởi cả Host App lẫn Submodule của đối tác.
* **Utils Định Kiểu (Style Helpers)**:
  * *Vị trí*: `packages/design-system/src/utils/` (hoặc trực tiếp trong file index.ts).
  * *Ví dụ*: `cn(...inputs)` (kết hợp Tailwind class).

### C. Quy tắc đặt Constants (Hằng Số):
* **Hằng Số UI & Theme**:
  * *Vị trí*: `packages/design-system/src/constants/`
  * *Ví dụ*: `THEMES` (bảng màu light/dark), `TRANSITIONS`, `BREAKPOINTS`.
* **Hằng Số API & Nghiệp Vụ**:
  * *Vị trí*: `packages/shared-core/src/constants/`
  * *Ví dụ*: `API_STATUS` ('loading', 'success'), `ERROR_CODES` (401, 1027).
* **Hằng Số Native Bridge**:
  * *Vị trí*: `packages/native-bridge/src/constants/`
  * *Ví dụ*: `BRIDGE_ACTIONS` ('scanQR', 'getLocation').

---

## 11. Kiến Trúc Các Chức Năng Base (i18n, Zustand, Assets, Pages, Hooks)

Trong Monorepo v2.0, các chức năng base được thiết lập theo mô hình tập trung và tái sử dụng tối đa giữa Host App và các submodule đối tác:

### A. Đa ngôn ngữ (Translation với i18n)
* **Thư viện sử dụng**: `i18next` & `react-i18next`.
* **Cấu hình dùng chung**: Đặt tại `packages/shared-core/src/i18n/`.
  * `locales/vi.json` & `locales/en.json`: Định nghĩa toàn bộ từ khóa ngôn ngữ dùng chung.
  * `index.ts`: Khởi tạo và liên kết resources.
* **Cách sử dụng**:
  ```tsx
  import { useLanguage } from '@8386/shared-core';
  
  const { t, language, changeLanguage } = useLanguage();
  return <p>{t('common.welcome')}</p>;
  ```

### B. Quản lý trạng thái (Zustand Stores)
* **Cấu hình dùng chung**: Đặt tại `packages/shared-core/src/store/`.
  * `useAuthStore.ts`: Quản lý session đăng nhập, thông tin người dùng (`userInfo`, `token`).
  * `useAppStore.ts`: Quản lý cấu hình toàn ứng dụng như theme hiện tại (`default`, `gold`, `neon`), ngôn ngữ (`vi`, `en`), trạng thái mở/đóng sidebar.
* **Đặc tính**: Các store này được export từ package `@8386/shared-core` để cả Host App lẫn các submodule nhúng trực tiếp đều có thể đọc/ghi chung một nguồn dữ liệu (Single Source of Truth).

### C. Quản lý tài nguyên (Assets)
* **Tài nguyên giao diện dùng chung (Shared Assets)**:
  * *Vị trí*: `packages/design-system/src/assets/`
  * *Ví dụ*: Fonts chữ của dự án, Logo dùng chung (dạng SVG), các icon SVG hệ thống.
* **Tài nguyên riêng biệt (Local Assets)**:
  * *Vị trí*: `apps/host-app/src/assets/` hoặc thư mục asset của submodule.
  * *Ví dụ*: Các ảnh minh họa banner quảng cáo cụ thể, ảnh chụp màn hình cục bộ.

### D. Cấu trúc Trang (Pages Layout)
* **Phân trang trong Host App**:
  * *Vị trí*: `apps/host-app/src/pages/`
  * *Các page mẫu đã dựng*:
    * `Home.tsx`: Trang chủ hiển thị thông tin chào mừng, chuyển đổi ngôn ngữ nhanh.
    * `Chat.tsx`: Trang tích hợp chatbot phân tích tài chính mẫu, hỗ trợ vẽ biểu đồ Chart.js, hiển thị bảng và Speech-to-Text qua Native Bridge.
    * `Settings.tsx`: Trang cấu hình hệ thống, cho phép thay đổi giao diện động (Theme).
* **Định tuyến (Routing)**: Sử dụng `react-router-dom` (v7) quản lý trực tiếp trong `apps/host-app/src/App.tsx`.

### E. Reusable Hooks (Custom Hooks)
* **Hooks Nghiệp Vụ/Hệ Thống Dùng Chung**:
  * *Vị trí*: `packages/shared-core/src/hooks/`
  * *Ví dụ*:
    * `useDebounce`: Trì hoãn cập nhật giá trị (tối ưu hóa lượt gọi API khi user gõ phím).
    * `useLanguage`: Đồng bộ hóa trạng thái ngôn ngữ với store và i18n instance.

---

## 12. Cơ Chế Quản Lý Thư Viện (Yarn Workspaces & Lockfile)

Trong Monorepo v2.0, việc quản lý các package.json và cài đặt thư viện tuân theo các nguyên tắc sau:

### A. Vai trò của package.json từng cấp
* **Root package.json**: Định nghĩa cấu trúc monorepo qua thuộc tính `"workspaces"`, chứa các script chạy toàn cục thông qua Turborepo (ví dụ: `turbo run dev`, `turbo run build`) và các devDependencies dùng chung cho toàn bộ dự án.
* **Workspace package.json** (ở `apps/*` và `packages/*`): 
  * Định danh package qua `"name"` (ví dụ: `"@8386/shared-core"`).
  * Chỉ định entrypoint qua `"main"` và `"types"`.
  * Khai báo liên kết trong dependencies (ví dụ Host App dùng `"@8386/shared-core": "*"`). Yarn sẽ tự động tạo symlink trỏ thẳng vào source code thô giúp cập nhật thay đổi tức thì (Live Symlinks).

### B. Cơ chế Single Lockfile
* Toàn bộ monorepo **chỉ tồn tại một file `yarn.lock` duy nhất ở thư mục gốc**.
* Yarn sẽ gom (hoist) toàn bộ thư viện cần cài đặt của các app/package con về thư mục `node_modules` ở root. Điều này giúp tối ưu dung lượng đĩa, tăng tốc độ cài đặt và tránh lỗi lệch phiên bản giữa các môi trường (Dependency Drift).

### C. Cách cài thêm package mới
Đứng ở thư mục gốc của monorepo và chạy các câu lệnh sau (tuyệt đối không `cd` vào các thư mục con rồi chạy `yarn add`):
* **Cài package cho 1 workspace cụ thể**:
  ```bash
  yarn workspace <workspace-name> add <package-name>
  ```
  *Ví dụ*: `yarn workspace @8386/host-app add lucide-react`
* **Cài package dùng chung ở root** (chỉ dành cho dev-tools hoặc linting toàn cục):
  ```bash
  yarn add -W -D <package-name>
  ```

---

## 🛠️ Hướng dẫn cho người mới bắt đầu (Quick Start)

Chào mừng bạn gia nhập dự án! Để chạy base monorepo v2.0 trên máy của bạn, hãy làm theo các bước sau:

### Bước 1: Cài đặt ban đầu
1. Mở Terminal và di chuyển vào thư mục dự án mới:
   ```bash
   cd /Users/nghiama/Desktop/Projects/8386-monorepo
   ```
2. Thực hiện cài đặt các dependencies (Yarn Workspaces sẽ tự động link các package nội bộ):
   ```bash
   yarn install
   ```

### Bước 2: Chạy môi trường Development
Chạy lệnh dev từ thư mục gốc (Turborepo sẽ khởi chạy song song dev server của host app):
```bash
yarn dev
```
Mặc định ứng dụng sẽ chạy tại: `http://localhost:3000`

### Bước 3: Cách phát triển tính năng mới

* **Muốn thêm/sửa UI component dùng chung hoặc CSS?**
  * Thêm UI component vào: `packages/design-system/src/components/`
  * Thêm constants theme vào: `packages/design-system/src/constants/`
  * Cập nhật export tại: `packages/design-system/src/index.ts`
* **Muốn thêm hàm gọi Native App mới?**
  * Khai báo hằng số action tại: `packages/native-bridge/src/constants/actions.ts`
  * Mở `packages/native-bridge/src/index.ts` và khai báo thêm hàm bọc `callNative(...)`.
* **Muốn thêm API endpoint, Zustand state hay helper dùng chung?**
  * Thêm util helper vào: `packages/shared-core/src/utils/`
  * Thêm constants api vào: `packages/shared-core/src/constants/`
  * Export tại: `packages/shared-core/src/index.ts`
* **Muốn tích hợp submodule đối tác?**
  Clone repo của đối tác vào thư mục `submodules/` và cấu hình package.json của họ để liên kết với các `@8386/*` packages dùng chung.
