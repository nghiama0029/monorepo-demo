# Rule: Xương Sống Kiến Trúc Frontend 8386 Mini App (React + Tailwind CSS v4)

## Mục Đích
Định nghĩa các nguyên tắc kiến trúc và giao diện cốt lõi mang tính thực tiễn cao cho dự án 8386 Mini App (Quản lý tài sản, đầu tư vàng, cổ phiếu, tiết kiệm, bảo hiểm và tài chính cá nhân). Agent phải tuân thủ các quy tắc này khi tạo hoặc sửa đổi các file giao diện và logic.

---

## 1. Triết Lý Thiết Kế (Design Philosophy)
- **Premium Luxury Minimalism** — Giao diện sang trọng, chuyên nghiệp, tạo độ tin cậy cao của một ứng dụng quản lý tài chính/đầu tư. Sử dụng các gam màu vàng hoàng kim, đen anthracite, xám titan, và xanh lục bảo (đã định nghĩa trong `packages/design-system/src/index.css` `@theme`).
- **Alive & Responsive** — Mọi nút nhấn (button), thẻ hiển thị (card), tab chuyển đổi và biểu đồ phải có chuyển động mượt mà (micro-animations), phản hồi tức thì khi người dùng tương tác.
- **Mobile-First/Webview-Optimized** — Ứng dụng chạy chủ yếu trên nền tảng di động (webview trong Mini App). Giao diện PHẢI tối ưu hóa trước tiên cho màn hình mobile (360px - 430px). Các nút nhấn phải lớn hơn 44px (touch target target).

---

## 2. Cấu Trúc Monorepo (React & TypeScript)
Dự án được cấu trúc theo mô hình Monorepo (Yarn Workspaces & Turborepo) chia làm hai vùng chính:

### 2.1 Các Ứng Dụng (apps/)
* **`apps/host-app/`**: Ứng dụng React chính (chạy trên Vite + React Router v7).
  * `src/main.tsx`: File khởi chạy ứng dụng.
  * `src/App.tsx`: Routing chính và hiển thị layout gốc.
  * `src/pages/`: Chứa các trang tính năng cụ thể (ví dụ: `Chat.tsx`, `Home.tsx`, `Gold.tsx`, `Saving.tsx`,...).

### 2.2 Các Package dùng chung (packages/)
* **`packages/design-system/`**: Nơi lưu giữ hệ thống thiết kế giao diện.
  * `src/components/`: Các UI components dùng chung (Button, Card, Modal, Input, Switch,...).
  * `src/assets/`: Hình ảnh, logo, fonts tĩnh dùng chung.
  * `src/index.css`: File định nghĩa styling chính, cấu hình theme Tailwind CSS v4 và các keyframes/utility class.
* **`packages/shared-core/`**: Nơi chứa toàn bộ logic nghiệp vụ phi giao diện.
  * `src/api/`: Các tệp gọi API kết hợp Axios/React Query hooks (ví dụ: `gold.api.ts`, `saving.api.ts`).
  * `src/store/`: Quản lý state toàn cục qua Zustand (ví dụ: `useAuthStore.ts`).
  * `src/i18n/`: Cấu hình đa ngôn ngữ.
  * `src/constants/`: Các hằng số định cấu hình, định tuyến (ROUTES), query keys,...
  * `src/hooks/`: Các custom React hooks dùng chung.
  * `src/utils/`: Các hàm tiện ích bổ trợ (format tiền tệ, format số điện thoại,...).
* **`packages/native-bridge/`**: Cầu kết nối trung gian đến ứng dụng Native của điện thoại.
  * `src/bridge.ts`: Cung cấp hàm `callNative`, `startNativeSpeechToText`, và đăng ký callback.

---

## 3. Styling Với Tailwind CSS v4
- **Tailwind CSS v4 Configuration**: Dự án sử dụng Tailwind v4 (`@import 'tailwindcss'` và `@tailwindcss/vite` / `@tailwindcss/postcss`).
- **Theme & Colors**: Không viết CSS inline hoặc dùng mã Hex trực tiếp trong code UI. Sử dụng các biến CSS được khai báo trong `@theme` tại `packages/design-system/src/index.css`.
  - Các màu chính: `var(--color-yellow-primary)` (#ffe148), `var(--color-black-primary)` (#1b2831), `var(--color-gray-primary)` (#6c7d97), `var(--color-green-primary)` (#0cb446), `var(--color-blue-primary)` (#141ed2), `var(--color-red-primary)` (#f85454).
- **Responsive & Touch Targets**: Sử dụng các breakpoint di động chuyên biệt được định nghĩa trong theme: `xxs` (377px), `390` (390px), `xxxs` (345px), `xs` (360px) cùng các class responsive chuẩn (`sm:`, `md:`).

---

## 4. Quản Lý State (Zustand)
- Các Zustand store được định nghĩa trong `packages/shared-core/src/store/`.
- **Performance Rule**: Luôn sử dụng selectors khi truy cập state từ Zustand để tránh re-render không cần thiết:
  ```typescript
  // ĐÚNG:
  const user = useUserStore(state => state.user);
  // SAI:
  const { user } = useUserStore();
  ```
- Tránh lạm dụng Zustand cho các state nội bộ của component.

---

## 5. Tương Tác API & Cache Dữ Liệu
- **Axios & React Query (v5)**: Sử dụng `@tanstack/react-query` kết hợp với `AxiosService` (đã cấu hình sẵn get/post/put/delete và custom instance cho Mini App).
- **Quy tắc tổ chức**:
  - Viết định nghĩa API và hook React Query tương ứng **trong cùng một file** tại `packages/shared-core/src/api/[feature].api.ts` để dễ quản lý.
  - Sử dụng interface cụ thể cho payload request và dữ liệu response.
  - Sử dụng `BaseResponseProps<T>` làm kiểu dữ liệu trả về chuẩn từ API.
  - Ví dụ:
    ```typescript
    export const useGetLuckyDailyQuery = () => {
      return useQuery({
        queryKey: [LUCKY_DAILY_KEY],
        queryFn: getLuckyDaily,
        select: res => res?.data as ILuckyDailyResponse,
      });
    };
    ```

---

## 6. Trực Quan Hóa & Hiệu Ứng (Micro-interactions)
- Dùng **Chart.js** (`react-chartjs-2`) kết hợp với plugin `chartjs-plugin-datalabels` để vẽ các biểu đồ phân tích cơ cấu tài sản, tăng trưởng đầu tư, xu hướng tài chính.
- Sử dụng các animation định nghĩa sẵn trong `packages/design-system/src/index.css` để tăng tính sinh động:
  - `animate__pulseScale`, `rubberBand-soft`, `heartBeat-soft` cho các thẻ, nút bấm cần kích thích tương tác.
  - `animate-tada-border` cho viền các hộp chứa/nút nhấn quan trọng.
- Khi gửi request hoặc thực hiện thanh toán/đầu tư, hiển thị loader (`.loading-animation` / `.loader-animation`) để ngăn chặn việc double-click của người dùng.

---

## 7. Khả Năng Tiếp Cận (Accessibility) & Form Formatting
- Định dạng tiền tệ: Sử dụng `react-number-format` hoặc helper `formatCurrency` khi hiển thị số dư, giá vàng, mệnh giá đầu tư.
- Input tiền tệ: Luôn dùng đúng `type="text"` hoặc component format số chuyên biệt, kết hợp bàn phím số thích hợp (`inputMode="decimal"` hoặc `numeric`).
- SEO & Semantic HTML: Sử dụng đúng các thẻ `<main>`, `<section>`, `<header>`, `<footer>`. Các thẻ `button` không có nhãn chữ phải có thuộc tính `aria-label`.

---

## 8. Nguyên Tắc Tránh Hardcode & Định Nghĩa Hằng Số (Constants Rule)
- **Bắt buộc sử dụng Hằng số (Constants)**: Đối với bất kỳ giá trị chuỗi (string), đường dẫn (path/Route), mã trạng thái, hoặc giá trị cấu hình nào được sử dụng từ **2 lần trở lên**, lập trình viên PHẢI định nghĩa hằng số và sử dụng hằng số đó thay vì viết trực tiếp chuỗi thô (hardcoded string).
- **Ví dụ cụ thể**:
  - Các đường dẫn định tuyến (Route Paths): Định nghĩa `ROUTES` constant (như `ROUTES.HOME = '/'`, `ROUTES.CHAT = '/chat'`, `ROUTES.SETTINGS = '/settings'`) và sử dụng trong component `<Route path={ROUTES.HOME} />`, `<Link to={ROUTES.HOME} />`.
  - Các khóa truy vấn API / Cache (Query Keys): Định nghĩa hằng số `QUERY_KEYS` để sử dụng đồng nhất giữa hàm Fetch, React Query và Mutation.
