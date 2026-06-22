---
name: find-bugs
description: Tìm bug, lỗ hổng bảo mật và vấn đề chất lượng code trong các thay đổi của nhánh local. Sử dụng khi được yêu cầu review thay đổi, tìm bug, review bảo mật, hoặc kiểm tra code trên nhánh hiện tại.
risk: unknown
source: community
---

# Tìm Bug Frontend

Review các thay đổi trên nhánh này để tìm bug, lỗ hổng bảo mật, lỗi logic và vấn đề chất lượng code trong dự án React + TypeScript.

## Khi nào sử dụng
- Bạn cần review tập trung vào bug, vấn đề bảo mật, hoặc thay đổi code rủi ro.
- Tác vụ liên quan đến kiểm tra diff của nhánh hiện tại thay vì triển khai hành vi mới.
- Bạn muốn quy trình review có cấu trúc với xác minh dựa trên checklist cho các file đã thay đổi.

## Giai đoạn 1: Thu thập đầu vào đầy đủ

1. **Đọc file `.agent/rules/load-learnings.md`** để nắm rõ chuẩn code, lint và conventions của dự án trước khi tiến hành phân tích sửa lỗi.
2. Lấy TOÀN BỘ diff: `git diff $(gh repo view --json defaultBranchRef --jq '.defaultBranchRef.name')...HEAD` (hoặc compare với branch chính nếu chạy trong môi trường Git).
3. Nếu đầu ra bị cắt ngắn, đọc từng file đã thay đổi riêng lẻ cho đến khi bạn đã xem mọi dòng thay đổi.
4. Liệt kê tất cả các file được sửa đổi trong nhánh này trước khi tiến hành.

## Giai đoạn 2: Lập bản đồ bề mặt tấn công & Rủi ro Frontend

Cho mỗi file đã thay đổi, xác định và liệt kê:

* **User Inputs**: Các forms, inputs, query params từ URL, các event listener chạm/vuốt.
* **Global State & Storage**: Các store Zustand, LocalStorage, SessionStorage.
* **API Calls**: Các request gọi qua AxiosService / React Query.
* **DOM Mutations**: Sử dụng `dangerouslySetInnerHTML`, refs trực tiếp, các thư viện bên thứ ba (Swiper, Chart.js).
* **Navigation**: Định tuyến bằng React Router v7 (`useNavigate`, Link, loaders).

## Giai đoạn 3: Checklist lỗi & bảo mật Frontend (kiểm tra MỌI mục cho MỌI file)

* [ ] **XSS (Cross-Site Scripting)**: Có sử dụng `dangerouslySetInnerHTML` mà không qua sanitize? Có render input trực tiếp lên UI?
* [ ] **Lộ thông tin nhạy cảm**: Có lưu API key, credentials hoặc raw tokens trong source code / logs / localStorage không?
* [ ] **Zustand Re-render**: Có dùng store mà không qua selector (ví dụ: `const state = useStore()`) gây re-render liên tục?
* [ ] **Bất đồng bộ & Race Conditions**: Các request song song hoặc tuần tự có nguy cơ ghi đè state cũ nếu phản hồi bị trễ (race conditions trong useEffect)?
* [ ] **Memory Leaks**: Có `useEffect` nào đăng ký listener (`addEventListener`, `setInterval`, WebSocket) nhưng quên dọn dẹp (cleanup function)?
* [ ] **TypeScript Type Safety**: Có sử dụng kiểu `any` tùy tiện hoặc ép kiểu `as` không an toàn gây crash runtime?
* [ ] **Lỗi Logic Nghiệp Vụ Tài Chính**:
  - Các phép tính toán giá trị vàng, lãi suất tiết kiệm, tiền tệ có bị sai lệch làm tròn (floating point issues)?
  - Có kiểm tra chia cho 0 trong các tỷ lệ/phần trăm?
  - Có format đúng tiền tệ bằng `react-number-format` hay helper trước khi hiển thị?
* [ ] **Lỗi UI/UX Mobile**:
  - Touch targets có quá nhỏ (< 44px)?
  - Input tiền tệ/số có bị bật bàn phím chữ thay vì bàn phím số (`inputMode="decimal"`)?
  - CSS layout có bị vỡ khi responsive hoặc khi bàn phím ảo (virtual keyboard) đẩy giao diện lên?

## Giai đoạn 4: Xác minh

Cho mỗi vấn đề tiềm ẩn:

* Kiểm tra xem nó đã được xử lý ở nơi khác trong code đã thay đổi chưa.
* Tìm kiếm test hiện có bao phủ kịch bản đó.
* Đọc ngữ cảnh xung quanh để xác minh vấn đề là thực sự.

## Giai đoạn 5: Kiểm tra trước kết luận

Trước khi hoàn thiện, bạn PHẢI:

1. Liệt kê mọi file bạn đã review và xác nhận bạn đã đọc hoàn toàn.
2. Liệt kê mọi mục checklist và ghi chú bạn đã tìm thấy vấn đề hay xác nhận sạch.
3. Liệt kê bất kỳ khu vực nào bạn KHÔNG THỂ xác minh đầy đủ và lý do.
4. Chỉ sau đó mới đưa ra kết quả cuối cùng.

## Định dạng đầu ra

**Ưu tiên**: Bug nghiêm trọng > Lỗ hổng bảo mật > Hiệu năng/Re-render > Chất lượng code.

**Bỏ qua**: Vấn đề style viết code thông thường (đã có Prettier tự động xử lý).

Cho mỗi vấn đề:

* **File:Dòng** - Mô tả ngắn gọn
* **Mức độ**: Nghiêm trọng/Cao/Trung bình/Thấp
* **Vấn đề**: Sai ở đâu
* **Bằng chứng**: Tại sao đây là vấn đề thực sự (chưa được sửa, không có test hiện có, v.v.)
* **Cách sửa**: Đề xuất cụ thể
* **Tham khảo**: OWASP, React Docs, TypeScript best practices nếu áp dụng.

Nếu bạn không tìm thấy gì đáng kể, hãy nói như vậy - đừng bịa ra vấn đề.

Không thực hiện thay đổi - chỉ báo cáo kết quả. Tôi sẽ quyết định xử lý gì.

## Giới hạn
- Chỉ sử dụng skill này khi tác vụ rõ ràng phù hợp với phạm vi mô tả ở trên.
- Không coi kết quả đầu ra là thay thế cho việc xác thực, kiểm thử hoặc review chuyên gia theo môi trường cụ thể.
- Dừng lại và hỏi làm rõ nếu thiếu đầu vào cần thiết, quyền truy cập, ranh giới an toàn hoặc tiêu chí thành công.
