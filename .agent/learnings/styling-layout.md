# Styling & Theme Guidelines

Dự án 8386 sử dụng **Tailwind CSS v4** với mô hình thiết kế **CSS-first**, loại bỏ file `tailwind.config.js` truyền thống và khai báo trực tiếp toàn bộ tokens, fonts, themes cấu hình ngay trong file CSS chính của dự án.

---

## 1. Kiến Trúc CSS & Font Chữ (`src/index.css`)

### Cấu hình Import & Layer
* Toàn bộ Tailwind v4 được nạp thông qua `@import 'tailwindcss';` ở đầu file.
* Các CSS custom properties được đặt trong block `@theme` thay cho cấu hình file JS cũ.

### Fonts
Dự án sử dụng hai bộ font chính được self-host cục bộ để tối ưu tốc độ tải và đảm bảo hiển thị offline tốt:
1. **FZ Poppins** (`--font-primary`): Font chính cho UI, hỗ trợ các weights từ `400` đến `800` (Regular, Medium, SemiBold, Bold, ExtraBold).
2. **Space Mono** (`--font-space-mono`): Dành riêng cho hiển thị số liệu số dư, mã giao dịch, số tài khoản.

```css
@theme {
  --font-primary: 'FZ Poppins', 'sans-serif';
  --font-space-mono: 'Space Mono';
}
```

---

## 2. Kiểm Soát Việc Chọn Văn Bản (User Select)

Để giả lập trải nghiệm giống như ứng dụng Native khi chạy trên WebView / Mobile, ứng dụng chặn hành vi bôi đen/chọn văn bản mặc định của trình duyệt:

```css
:root {
  -webkit-user-select: none;
  -ms-user-select: none;
  user-select: none;
}
```

Tuy nhiên, đối với các trường nhập liệu và văn bản có thể chỉnh sửa, thuộc tính này bắt buộc phải được kích hoạt lại để người dùng có thể thao tác copy/paste bình thường:

```css
input,
textarea,
[contenteditable='true'] {
  -webkit-user-select: text;
  -ms-user-select: text;
  user-select: text;
}
```

---

## 3. Quy chuẩn Thiết Kế Màu Sắc & Tokens
Hệ màu sắc được chia thành các nhóm rõ ràng sử dụng hậu tố primary/secondary/third:
* **Blacks** (`--color-black-primary`): Màu chữ chính, nền tối, tiêu đề.
* **Grays** (`--color-gray-primary`): Màu chữ phụ, border, màu nền phụ.
* **Yellows** (`--color-yellow-primary`): Điểm nhấn thương hiệu, nút nhấn nổi bật, ngôi sao đánh giá.
* **Reds / Greens / Blues**: Các màu chỉ thị trạng thái (Lỗi/Thành công/Thông tin).

Khi code UI, hãy sử dụng các class utility của Tailwind tương ứng trực tiếp:
* ❌ **Tránh**: Sử dụng mã hex cứng như `text-[#1b2831]`
*  **Nên**: Sử dụng class đã cấu hình qua theme như `text-black-primary` hoặc `bg-gray-secondary`
