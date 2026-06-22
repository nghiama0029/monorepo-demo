# API Architecture & Query Patterns

Dự án 8386 sử dụng kiến trúc giao tiếp API đồng bộ và phi đồng bộ dựa trên sự kết hợp giữa **Axios** (cho các request HTTP cơ bản và interceptors) và **React Query v5** (cho việc quản lý state, caching, và lifecycle của data).

---

## 1. Cấu trúc Axios Instance (`src/apis/services/instance.ts`)

Hệ thống duy trì hai instance Axios riêng biệt để gọi tới hai gateway dịch vụ khác nhau:
1. **Main API Instance** (`VITE_API_ENDPOINT`): Dịch vụ lõi Smart Finance.
2. **Mini App Instance** (`VITE_API_ENDPOINT_MINIAPP`): Dịch vụ của Mini App.

Cấu hình request/response được quản lý tập trung thông qua Interceptors:

```typescript
// Lấy Token động cho từng request tùy thuộc vào Endpoint
const getTokenByEndpoint = () =>
  baseURL === VITE_API_ENDPOINT_MINIAPP
    ? getAccessTokenMiniApp()
    : getAccessToken();
```

### Xử lý Hết hạn Phiên làm việc (Session Expired)
Khi API trả về mã lỗi `1027`, interceptor phản hồi sẽ đánh dấu phiên làm việc đã hết hạn, hủy toàn bộ các request đang chờ (`cancelAll()`), xóa `sessionStorage` và điều hướng người dùng về trang expired session:
```typescript
if (error.response?.data?.code === 1027) {
  expiredSession = true;
  cancelAll?.();
  sessionStorage.clear();
  window.location.href = `/8386${PATH_EXPIRED_SESSION}`;
  return;
}
```

---

## 2. Cơ chế De-duplication Token Refresh (`smartfinanceService.ts`)

Khi gặp lỗi `401 Unauthorized`, hệ thống tự động làm mới access token bằng refresh token. Để tránh việc gửi nhiều request refresh token cùng một lúc khi nhiều API đồng thời thất bại (gây ra overload hoặc vô hiệu hóa token do race condition), hệ thống sử dụng một biến Promise toàn cục làm cơ chế khóa (lock):

```typescript
let refreshTokenPromise: Promise<any> | null = null;

export const refreshTokenGlobal = async () => {
  if (!refreshTokenPromise) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return;

    refreshTokenPromise = onRefreshTokenSmartFinance(refreshToken)
      .then(async res => {
        const { data } = res || {};
        // Tái kết nối WebSocket sau khi có token mới
        await socketManager.reconnect();
        if (data?.data) {
          setSessionStored(SIGNATURE, {
            access_token: data.data.accessToken,
            refresh_token: data.data.refreshToken,
          });
        }
        return res;
      })
      .finally(() => {
        refreshTokenPromise = null; // Reset lock
      });
  }
  return refreshTokenPromise;
};
```

---

## 3. Query Parameters Binding Hook (`src/hooks/use-query-params.tsx`)

Để đồng bộ hóa bộ lọc tìm kiếm (pagination, filter) giữa UI và API, dự án cung cấp hook `useQueryParams`. Hook này quản lý state phân trang và bộ lọc, đồng thời tự động reset `pageNumber` về `0` khi các tiêu chí lọc thay đổi:

```typescript
const useQueryParams = <TQuery extends Record<string, unknown>>(initParams: Partial<TQuery> = {}) => {
  const [queryParams, setQueryParams] = useState({
    pageSize: 10,
    pageNumber: 0,
    ...initParams
  });

  const memoSetQueryParams = useCallback(
    (newQueryParams: Partial<TQuery>) =>
      setQueryParams(prevState => ({
        ...prevState,
        ...newQueryParams,
        ...(!newQueryParams?.pageNumber && { pageNumber: 0 }), // Tự động reset pageNumber
      })),
    []
  );

  return { queryParams, setQueryParams, ... };
};
```

---

## 4. Các Quy chuẩn Đặt Tên & Cấu Trúc Hooks API
* **Tách biệt API và Hook**: API gọi Axios và custom hooks React Query (`useQuery` hoặc `useMutation`) được khai báo chung trong cùng một file API (ví dụ: `src/apis/gold.api.ts`).
* **Sử dụng `select` để lọc dữ liệu**: Tránh xử lý dữ liệu thô trong Component. Hãy dùng option `select` của React Query để biến đổi/lọc dữ liệu trước khi trả về:
  ```typescript
  export const useGetSavingDetail = () => {
    return useQuery({
      queryKey: [GET_SAVING_DETAIL],
      queryFn: getSavingDetail,
      select: res => uniqBy(res.data.map(item => ({ ... })), 'id'),
    });
  };
  ```
* **Invalidation chiến lược**: Khi mutation thành công, sử dụng `useQueryClient` để invalidate tất cả các query liên quan để cập nhật giao diện ngay lập tức:
  ```typescript
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: [GET_SAVING_GOAL_LIST] });
    queryClient.invalidateQueries({ queryKey: [GET_SAVING_GOAL_SUMMARY] });
  }
  ```
