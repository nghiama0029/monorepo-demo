# 8386 Mini App Monorepo v2.0

Chào mừng đến với hệ thống Monorepo v2.0 của dự án **8386 Mini App** (Quản lý tài sản, đầu tư vàng, tiết kiệm, bảo hiểm và tài chính cá nhân). Dự án được tối ưu hóa cho môi trường di động (WebView) với cấu trúc hiệu quả, hiện đại và khả năng tái sử dụng mã nguồn tối đa.

---

## 🚀 Công Nghệ Sử Dụng
* **Core**: React 19, TypeScript, Vite.js
* **Styles**: Tailwind CSS v4 (sử dụng CSS-first configuration và CSS variables)
* **Package Manager**: Yarn Workspaces (quản lý dependency tập trung)
* **Monorepo Build Engine**: Turborepo (tối ưu hóa tốc độ build và caching)
* **Libraries**: Zustand (quản lý state), react-router-dom v7 (định tuyến), i18next (đa ngôn ngữ).

---

## 📁 Cấu Trúc Dự Án
```text
8386-monorepo/
├── apps/
│   └── host-app/             # Ứng dụng chính (Host App Shell) chứa header, footer, routing
├── packages/
│   ├── design-system/        # UI components (Button), Design Tokens, CSS Theme & Utilities (cn)
│   ├── native-bridge/        # Cổng giao tiếp với Native App (iOS/Android WebView Bridge)
│   └── shared-core/          # Global stores (auth/app), API instance, i18n, custom hooks, constants
└── docs/                     # Tài liệu kỹ thuật chi tiết
```

---

## 🛠️ Lệnh Chạy Dự Án
Chạy tất cả lệnh tại thư mục gốc của monorepo:

* **Cài đặt dependencies**:
  ```bash
  yarn install
  ```
* **Chạy môi trường Development** (bao gồm hot-reload cho tất cả packages):
  ```bash
  yarn dev
  ```
* **Biên dịch Production** (kiểm tra TypeScript và build code tối ưu hóa):
  ```bash
  yarn build
  ```
* **Kiểm tra cú pháp (Linting)**:
  ```bash
  yarn lint
  ```

---

## 📦 Quản Lý Dependency & Thư Viện (Yarn Workspaces)

Monorepo này sử dụng cơ chế gom dependencies tập trung (Hoisting) tại Root để tối ưu dung lượng và tốc độ build. **Chỉ có duy nhất một file `yarn.lock` ở thư mục gốc**.

* **Cài package cho 1 workspace cụ thể** (Đứng tại thư mục gốc chạy lệnh):
  ```bash
  yarn workspace <workspace-name> add <package-name>
  ```
  *Ví dụ*: `yarn workspace @8386/host-app add lucide-react`
* **Cài package dùng chung ở root** (như dev tools, linting):
  ```bash
  yarn add -W -D <package-name>
  ```

---

## 💡 Nguyên Tắc Phát Triển
Để duy trì codebase sạch sẽ và dễ bảo trì, vui lòng tuân thủ:

1. **Vị trí viết code**:
   * *Component giao diện dùng chung*: Viết tại `packages/design-system/src/components/`
   * *Logic/Hằng số/Tiện ích dùng chung*: Viết tại `packages/shared-core/src/`
   * *Logic giao diện nghiệp vụ riêng*: Viết tại `apps/host-app/src/`
2. **Không Hardcode**: Bắt buộc định nghĩa hằng số trong thư mục `constants` đối với các giá trị dùng lại từ 2 lần trở lên (ví dụ: dùng `ROUTES.HOME` thay vì `'/'`).
3. **File `index.ts` sạch**: Các file `index.ts` ở thư mục gốc của packages chỉ được dùng để import/export (entrypoint), tuyệt đối không chứa logic hay function bên trong.

---

## 🤝 Tích Hợp Đối Tác (Partner Submodules)
Đối tác phát triển các tính năng chuyên biệt dưới dạng submodule hoặc iframe và tích hợp vào Host App.
* **SDK Bridge**: Giao tiếp qua `window.SmartFinanceSDK`.
* **Dịch vụ được chia sẻ**: Đối tác có thể lấy Access Token, thông tin User đã được xác thực từ Host App và yêu cầu chuyển trang an toàn thông qua SDK này.

---

## 📘 Xem Thêm Tài Liệu Chi Tiết
* [Hướng dẫn kiến trúc & thiết lập Monorepo](docs/monorepo-guide.md)
* [Cơ chế tích hợp ứng dụng đối tác](docs/partner-integration.md)
