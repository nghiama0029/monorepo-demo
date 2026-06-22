# Gold Trading Module Architecture

Module **Gold Trading** (Mua bán vàng) hỗ trợ khách hàng theo dõi biến động giá vàng SJC, kiểm tra hạn mức mua vàng hàng ngày, thực hiện mua vàng trực tuyến, ký hợp đồng điện tử và tải file hợp đồng PDF.

---

## 1. Các Luồng Nghiệp Vụ Chính

* **Theo dõi giá vàng**: Cập nhật giá mua/bán vàng miếng SJC theo thời gian thực (real-time rates) kết hợp giữa API polling thông thường và kết nối WebSocket STOMP.
* **Kiểm tra thời gian giao dịch**: Trước khi thực hiện mua vàng, client gọi `useGetTransTime` và `useGetGoldAllowedBuyTime` để xác thực hệ thống có đang trong khung giờ giao dịch hợp lệ hay không.
* **Hợp đồng điện tử (Electronic Contract)**:
  * Sau khi mua vàng thành công, hệ thống yêu cầu ký/tạo hợp đồng.
  * Hợp đồng được sinh ra dưới dạng tài liệu nhị phân PDF và tải về trực tiếp từ server dưới dạng **Blob**.

---

## 2. API Endpoints & Cấu hình Hợp đồng Nhị phân (`src/apis/gold.api.ts`)

Các API liên quan bao gồm:
* `AppEndpoint.GOLD_ACCUMULATIONS`: Xem số lượng vàng tích lũy hiện có của khách hàng.
* `AppEndpoint.GOLD_RATE_STALE_TIME` & `GOLD_EXCHANGE_RATE_HISTORY`: Xem lịch sử biến động giá vàng.
* `AppEndpoint.GOLD_GOLD_ROOM`: Xem thông tin phòng giao dịch vàng vật chất để nhận vàng.
* `AppEndpoint.GOLD_PURCHASE_LIMIT`: Hạn mức giao dịch tối đa trong ngày của user.
* `AppEndpoint.GOLD_GENERATE_CONTRACT` & `GOLD_CONTRACT_BY_ID`: Sinh hợp đồng và tải tài liệu PDF.

### Tải File Hợp Đồng PDF Dưới Dạng Blob
Để nhận tài liệu PDF từ server bảo mật, request Axios bắt buộc phải cấu hình `responseType: 'blob'`. React Query mutation / query sẽ nhận về dữ liệu nhị phân này để hiển thị hoặc cho phép người dùng tải xuống client:

```typescript
// Gọi API lấy file hợp đồng nhị phân
const getGoldContractById = async (id: string) => {
  const res = await AxiosService.get(
    `${AppEndpoint.GOLD_CONTRACT_BY_ID}/${id}`,
    {
      responseType: 'blob', // Bắt buộc nhận dạng Blob
    }
  );
  return res;
};

// Hook React Query lấy hợp đồng
export const useGetGoldContractId = (id?: string) => {
  return useQuery({
    queryKey: [GOLD_CONTRACT_ID, id],
    queryFn: () => getGoldContractById(id!),
    enabled: !!id,
  });
};
```

---

## 3. Quản lý Khung giờ Giao dịch
Thời gian giao dịch mua bán vàng bị giới hạn nghiêm ngặt. Hệ thống sử dụng query `useGetTransTime` để cập nhật trạng thái hoạt động:

```typescript
export const useGetTransTime = () => {
  const res = useQuery({
    queryKey: [GOLD_TRANS_TIME],
    queryFn: getGoldTranstime,
    select(data) {
      return data?.data; // Trả về trạng thái hoạt động (OPEN/CLOSED)
    },
  });
  return { ...res };
};
```
