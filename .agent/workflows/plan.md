---
description: Quy trình thực thi task coding với brainstorming, execution và lưu learnings tự động cho dự án chạy Yarn
---

# Task Execute Workflow

Quy trình 3 pha để thực thi một task coding: **Brainstorm → Execute → Save Learnings**.

---

## Pha 1: BRAINSTORM (Bắt buộc)

Trước khi code bất kỳ thứ gì, AI **PHẢI** thực hiện quy trình brainstorming.

### Bước 1.1: Load Learnings liên quan

1. Đọc danh sách các file trong `.agent/learnings/` để tìm các file liên quan đến feature/chức năng của task hiện tại (ví dụ: `saving.md`, `gold.api.md`).
2. Đọc file `.agent/rules/load-learnings.md` để nắm rõ chuẩn cấu hình lint/formatting ESLint của Frontend.
3. Chỉ đọc nội dung các file learnings liên quan đó để áp dụng.
4. Tóm tắt ngắn: "Đã load X learnings liên quan đến task này: [danh sách file]".

### Bước 1.2: Gọi Brainstorming Skill

Mở và đọc file skill brainstorming tại một trong các đường dẫn sau:
- `.agent/skills/brainstorming/SKILL.md` (Thư mục skill cục bộ)
- `/Users/nghiama/.gemini/antigravity/skills/brainstorming/SKILL.md` (Thư mục skill toàn cục của agent)

Tuân thủ **toàn bộ** quy trình brainstorming skill:

1. **Understand Context**: Đọc các file liên quan trong project, hiểu trạng thái hiện tại.
2. **Ask Questions**: Hỏi 1 câu/lần, ưu tiên multiple-choice, cho đến khi hiểu rõ yêu cầu.
3. **Non-Functional Requirements**: Làm rõ performance, scale, security nếu relevant.
4. **Understanding Lock**: Tổng hợp 5-7 bullet points, liệt kê assumptions, hỏi xác nhận.
   - **KHÔNG được tiếp tục nếu chưa có xác nhận.**
5. **Design Approaches**: Đề xuất 2-3 phương án, nêu trade-offs.
6. **Present Design**: Trình bày thiết kế chi tiết theo từng phần nhỏ (200-300 từ), hỏi xác nhận sau mỗi phần.
7. **Decision Log**: Ghi lại mọi quyết định đã thống nhất.

### Gate: Không được chuyển sang Pha 2 nếu chưa hoàn thành Understanding Lock và chưa có design được xác nhận.

---

## Pha 2: EXECUTE

### Bước 2.1: Tạo Task Checklist

Dựa trên design đã được xác nhận ở Pha 1, tạo checklist chi tiết:

```markdown
- [ ] Task 1: Mô tả cụ thể
  - [ ] Sub-task 1.1
  - [ ] Sub-task 1.2
- [ ] Task 2: Mô tả cụ thể
```

### Bước 2.2: Thực thi từng bước

Với mỗi task trong checklist:

1. Đánh dấu `[/]` khi bắt đầu.
2. Thực hiện context audit theo quy trình:
   - Context Scan → Variable & State Tracing → Function & Dependency Check → Impact Verification
3. Viết code theo đúng conventions của project (xem `.agent/rules/web-design-backbone.md`) và tuân thủ chuẩn ESLint trong `.agent/rules/load-learnings.md`.
4. Đánh dấu `[x]` khi hoàn thành.

### Bước 2.3: Verify

Sau khi hoàn thành tất cả tasks:

1. Kiểm tra build: `yarn build`
2. Lint check: `yarn lint`
3. Nếu có test: `yarn test`
4. Nếu lỗi → quay lại Bước 2.2 để fix.

### Gate: Không được chuyển sang Pha 3 nếu build/lint còn lỗi.

---

## Pha 3: SAVE LEARNINGS (Bán tự động)

### Bước 3.1: Hỏi xác nhận

Sau khi task hoàn thành và verify thành công, AI **PHẢI** hỏi:

> "Task hoàn thành. Bạn có muốn lưu learnings từ task này không? (Có/Không)"

- Nếu **Không** → Kết thúc workflow.
- Nếu **Có** → Tiếp tục Bước 3.2.

### Bước 3.2: Trích xuất Learnings

AI phân tích toàn bộ conversation trong task này và trích xuất thông tin có giá trị tái sử dụng, phân loại vào các nhóm:

| File | Loại nội dung | Ví dụ |
|---|---|---|
| `patterns.md` | Coding patterns, conventions, cách dùng API/library | "SharedPrefs dùng pattern X cho biểu diễn số" |
| `architecture.md` | Quyết định kiến trúc, tại sao chọn approach A thay vì B | "Dùng Zustand selectors thay vì destructure để tránh re-render" |
| `bugs-solutions.md` | Lỗi đã gặp, root cause, cách fix | "Lỗi logic khi update gold.api → Cần map đúng interface BaseResponseProps" |
| `howto.md` | Quy trình step-by-step để thực hiện một việc cụ thể | "Cách tạo mới một trang đầu tư: 1. Thêm router... 2. Tạo components..." |

### Bước 3.3: Ghi vào file

- **Luôn dùng append mode** — KHÔNG BAO GIỜ ghi đè nội dung cũ.
- Mỗi entry theo format chuẩn:

```markdown
---

### [Tiêu đề ngắn gọn]
- **Ngày**: YYYY-MM-DD
- **Task**: [Mô tả task gốc]
- **Chi tiết**:
  [Nội dung learning — ngắn gọn, tập trung vào giá trị tái sử dụng]
- **Files liên quan**: `src/apis/gold.api.ts`, `src/pages/gold/index.tsx`
```

- Mỗi entry tối đa **150 từ** — chỉ giữ những gì thực sự cần thiết.
- Báo kết quả: "Đã lưu X entries vào: [danh sách file]".

---

## Kết thúc Workflow

Tóm tắt ngắn:
1. Task đã hoàn thành gì
2. Learnings đã lưu (nếu có)
3. Các action items còn lại (nếu có)
