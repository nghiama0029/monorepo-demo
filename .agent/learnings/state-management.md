# State Management & Real-time Integration

Dự án sử dụng **Zustand** làm thư viện quản lý state toàn cục kết hợp với **@stomp/stompjs** để triển khai kết nối WebSocket thời gian thực (ví dụ: cập nhật tỷ giá vàng, thông báo giao dịch).

---

## 1. Quy chuẩn Sử Dụng Zustand

### Khai báo Store
Store của Zustand được định nghĩa đơn giản, khai báo rõ ràng các state và actions:

```typescript
import { create } from 'zustand';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
  showToast: (message: string, type: ToastState['type']) => void;
}

export const useToastStore = create<ToastState>(set => ({
  message: '',
  type: 'info',
  showToast: (message, type) => set({ message, type }),
}));
```

### Sử dụng Zustand Selectors (Quy tắc bắt buộc)
Để tránh re-render không mong muốn trên Component khi các state khác trong store thay đổi, tuyệt đối **KHÔNG** destructure trực tiếp store. Thay vào đó, hãy luôn sử dụng **selectors**:

* ❌ **Sai (gây re-render thừa)**:
  ```typescript
  const { listGold, isLoading } = useGoldRateStore();
  ```
*  **Đúng (chỉ re-render khi giá trị chọn thay đổi)**:
  ```typescript
  const listGold = useGoldRateStore(state => state.listGold);
  const isLoading = useGoldRateStore(state => state.isLoading);
  ```

---

## 2. Kết nối WebSocket với Stomp & Hàng đợi Tin nhắn (Message Queue)

Dự án triển khai một mô hình kết nối WebSocket thông minh kết hợp giữa:
1. `useConnectSocketProvider`: Quản lý lifecycle kết nối STOMP client, đăng ký/hủy đăng ký topics.
2. `socketManager`: Đóng vai trò register/unregister callback phục hồi kết nối.
3. `socket-app-store.ts`: Zustand store quản lý instance STOMP client và **hàng đợi tin nhắn (buffer queue)**.

### Hàng đợi Tin nhắn chống Mất mát dữ liệu (Message Queueing)
Khi ứng dụng cần gửi một event lên server qua WebSocket (ví dụ: tracking, interaction) nhưng kết nối chưa được thiết lập hoặc bị mất đột ngột:
* Tin nhắn sẽ tự động được đưa vào hàng đợi `queue` trong store.
* Khi kết nối được thiết lập trở lại (`onConnect` kích hoạt action `setClient`), hệ thống tự động **flush queue** để đẩy toàn bộ tin nhắn tồn đọng lên server theo thứ tự.

```typescript
export const useSocketAppStore = create<SocketAppState>((set, get) => ({
  client: null,
  queue: [],

  setClient: client => {
    set({ client });
    if (client?.connected) {
      get().flushQueue(); // Tự động đẩy tin nhắn khi kết nối thành công
    }
  },

  publishEvent: input => {
    const { client, queue } = get();
    const message = { type: input.type, payload: JSON.stringify(input.payload) };

    if (client?.connected) {
      try {
        client.publish({ destination: SOCKET_DESTINATION, body: JSON.stringify(message) });
      } catch {
        set({ queue: [...queue, message] }); // Lỗi gửi -> lưu vào queue
      }
    } else {
      set({ queue: [...queue, message] }); // Chưa connect -> lưu vào queue
    }
  },

  flushQueue: () => {
    const { client, queue } = get();
    if (!client?.connected || queue.length === 0) return;
    const remain: SocketMessage[] = [];
    queue.forEach(msg => {
      try {
        client.publish({ destination: SOCKET_DESTINATION, body: JSON.stringify(msg) });
      } catch {
        remain.push(msg); // Nếu gửi lại vẫn lỗi -> giữ lại queue
      }
    });
    set({ queue: remain });
  }
}));
```

---

## 3. Tự động Làm Mới Token qua WebSocket
Trong hook `useConnectSocketProvider`, sự kiện đóng kết nối WebSocket (`onWebSocketClose`) sẽ kiểm tra nếu mã đóng kết nối là `4401` (Unauthorized) thì tự động gọi `refreshTokenGlobal()` để làm mới phiên đăng nhập và kết nối lại:

```typescript
onWebSocketClose: reason => {
  if (reason?.code === 4401) {
    refreshTokenGlobal(); // Tự động refresh token
  }
}
```
