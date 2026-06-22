# Saving V2 Module Architecture

Module **Saving V2** (Tiết kiệm phiên bản 2) là tính năng lõi hỗ trợ khách hàng quản lý tài chính cá nhân, khảo sát chân dung tiết kiệm, lập kế hoạch chi tiêu và quản lý mục tiêu tiết kiệm tích lũy theo thời gian.

---

## 1. Các Luồng Nghiệp Vụ Chính

```mermaid
graph TD
    A[Khách hàng] --> B[Khảo sát chân dung tiết kiệm /saving-survey]
    B --> C[Tạo chân dung tiết kiệm portraitSavings]
    C --> D[Cập nhật chi tiêu & thu nhập hàng tháng]
    D --> E[Tạo mục tiêu tiết kiệm hàng tháng]
    E --> F[Quản lý sổ tiết kiệm tích lũy / cố định]
```

### Quy tắc nghiệp vụ bắt buộc:
Khách hàng **bắt buộc phải thực hiện khảo sát** (`upsertSurveySavings`) để xác định chân dung tiết kiệm trước khi hệ thống cho phép cập nhật thu nhập, chi tiêu (`updateIncomeSpending`) hoặc thay đổi mục tiêu tiết kiệm hàng tháng (`updateSavingGoal`).

---

## 2. API Endpoints & Phân Loại Lãi Suất (`src/apis/saving-v2.api.ts`)

Hệ thống hỗ trợ 4 loại hình tiết kiệm chính với lãi suất tương ứng:
* `TIEN_GUI_SO_TICH_LUY`: Tiền gửi số tích lũy.
* `TIEN_GUI_SO_CO_DINH`: Tiền gửi số cố định.
* `TIET_KIEM_TIEN_LE`: Tiết kiệm tiền lẻ.
* `TIET_KIEM_TAI_QUAY`: Tiết kiệm tại quầy.

Các API liên quan bao gồm:
* `AppEndpoint.PORTRAIT_SAVINGS`: Lấy và cập nhật khảo sát chân dung.
* `AppEndpoint.SAVING_RATE`: Lấy lãi suất của 4 loại hình tiết kiệm trên.
* `AppEndpoint.WALLET_RATE`: Lấy lãi suất tài khoản thanh toán siêu lãi ngày.
* `AppEndpoint.SAVING_GOAL`: CRUD các mục tiêu tiết kiệm.
* `AppEndpoint.DEADLINE_NOTIFICATION_SAVING`: Danh sách và thao tác xóa các khoản tiết kiệm đến hạn hoặc được tất toán.

---

## 3. Các React Query Patterns Sử Dụng

### Sử dụng Phân Trang Vô Hạn (`useInfiniteQuery`)
Để hiển thị danh sách các khoản dành dụm đã đến hạn/được tất toán hoặc danh sách mục tiêu tiết kiệm dạng infinite scroll, module sử dụng `useInfiniteQuery`:

```typescript
export const useDealineNotificationSaving = (type: TypeNotification, savingGoalId?: string) => {
  return useInfiniteQuery({
    queryKey: [DEADLINE_NOTIFICATION_SAVING, type, savingGoalId],
    queryFn: async ({ pageParam = 0 }) => {
      const data = await getDealineNotificationSaving({
        page: pageParam,
        size: 10,
        type,
        savingGoalId,
      });
      return data.data;
    },
    initialPageParam: 0,
    getNextPageParam: lastPage => {
      const currentPage = lastPage?.pageInfo?.pageNo;
      const totalPage = lastPage?.pageInfo?.totalPage;
      if (currentPage == undefined) return undefined;
      return currentPage + 1 < totalPage ? currentPage + 1 : undefined;
    },
    select: data => {
      const pages = data?.pages ?? [];
      return {
        listData: pages.flatMap(page => page.content) ?? [],
        total: pages[0]?.pageInfo?.total ?? 0,
      };
    },
  });
};
```

### Cơ chế Tự động Làm mới Cache sau khi CRUD
Sau khi tạo, sửa, hoặc xóa thành công một mục tiêu tiết kiệm, query client sẽ tự động làm mới (`invalidateQueries`) toàn bộ cache liên quan để đảm bảo giao diện luôn hiển thị số liệu mới nhất:

```typescript
export const useCreateSavingGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSavingGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [GET_SAVING_GOAL_LIST] });
      queryClient.invalidateQueries({ queryKey: [GET_SAVING_GOAL_SUMMARY] });
      queryClient.invalidateQueries({ queryKey: [GET_SAVING_DETAIL] });
      queryClient.invalidateQueries({ queryKey: [GET_GOAL_STATISTICS] });
    },
  });
};
```
