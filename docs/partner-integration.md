# Hướng Dẫn Tích Hợp Ứng Dụng Đối Tác (Partner Mini-App) v2.0

Tài liệu này hướng dẫn chi tiết cách nhúng ứng dụng của đối tác (Partner Mini-App) vào ứng dụng chính (Host App / Smart Finance Shell) và cách hai bên tương tác, chia sẻ tài nguyên (Token, User Info, Navigation, Native Bridge).

---

## 1. Lựa Chọn Phương Án Tích Hợp

Tùy vào mối quan hệ với đối tác và độ tin cậy của mã nguồn, dự án hỗ trợ 2 cơ chế chính:

| Tiêu chí | Phương án 1: Compile-time (Yarn Workspaces) | Phương án 2: Run-time (Iframe Sandbox) |
| :--- | :--- | :--- |
| **Đối tượng** | Đối tác chiến lược, team nội bộ. | Đối tác độc lập bên ngoài. |
| **Hiệu năng** | Rất cao (chạy chung luồng JS, không có độ trễ giao tiếp). | Trung bình (giao tiếp bất đồng bộ qua `postMessage`). |
| **Bảo mật** | Thấp hơn (chia sẻ trực tiếp bộ nhớ JS). | Rất cao (Sandbox cô lập bằng Iframe). |
| **Cách triển khai** | Nhúng mã nguồn qua Git Submodule và build chung. | Nhúng qua thẻ `<iframe>`, đối tác tự host ứng dụng. |
| **Quy trình cập nhật** | Cần build và deploy lại Host App khi đối tác đổi code. | Đối tác tự deploy bên họ, Host App tự động cập nhật. |

---

## 2. Phương Án 1: Tích Hợp Compile-Time (Yarn Workspaces)

### Sơ đồ cấu trúc:
Mã nguồn của đối tác được nhúng trực tiếp vào thư mục `submodules/partner-miniapp` và được khai báo là một workspace trong `package.json` gốc.

### Cách chia sẻ service:
Đối tác import trực tiếp các thư viện nội bộ thông qua alias `@8386/*`.

#### Ví dụ mã nguồn của đối tác:
```tsx
// submodules/partner-miniapp/src/pages/Dashboard.tsx
import React from 'react';
import { useAuthStore, createAxiosInstance } from '@8386/shared-core';
import { cn } from '@8386/design-system';
import { callNative } from '@8386/native-bridge';

// Tạo Axios instance tự động đính kèm token của Host App vào header
const partnerApi = createAxiosInstance('https://api.partner-domain.com');

export default function PartnerDashboard() {
  // Lấy thông tin phiên đăng nhập dùng chung từ Host App
  const { userInfo, token } = useAuthStore();

  const handleScanQRCode = async () => {
    try {
      // Gọi camera thiết bị thông qua Native Bridge của Host
      const result = await callNative('scanQR', { mode: 'payment' });
      alert(`Mã QR quét được: ${result.qrCode}`);
    } catch (err) {
      console.error('Lỗi quét mã:', err);
    }
  };

  return (
    <div className={cn("p-6 rounded-2xl bg-white-primary shadow-sm")}>
      <h1 className="text-xl font-bold">Chào mừng, {userInfo?.fullName}</h1>
      <p className="text-xs text-gray-primary">Token của bạn: {token?.substring(0, 10)}...</p>
      
      <button 
        onClick={handleScanQRCode}
        className="mt-4 bg-blue-primary text-white-primary px-4 py-2 rounded-full"
      >
        Quét QR thanh toán
      </button>
    </div>
  );
}
```

---

## 3. Phương Án 2: Tích Hợp Run-Time (Iframe Sandbox)

### Cơ chế hoạt động:
Host App mở một cổng giao tiếp lắng nghe qua `window.addEventListener('message')`. Ứng dụng đối tác gửi yêu cầu (Request) lên Host bằng `window.parent.postMessage` và nhận kết quả (Response) trả về.

```
+-------------------------------------------------------------+
| HOST APP (Vite Shell)                                       |
|  - Lắng nghe Message Event                                  |
|  - Truy xuất Zustand / Axios / Native Bridge                |
|  - Phản hồi kết quả về Iframe                               |
+-------------------------------------------------------------+
                              ▲
                              │ postMessage (Bất đồng bộ)
                              ▼
+-------------------------------------------------------------+
| IFRAME (Partner Application - https://partner-app.com)       |
|  - Chạy trong sandbox an toàn                               |
|  - Gửi request mã hóa JSON                                   |
+-------------------------------------------------------------+
```

### Bước 1: Host App thiết lập Proxy Message Listener
Host App kiểm tra tính xác thực của Domain gửi tin nhắn và thực thi các cầu nối:

```typescript
// apps/host-app/src/components/PartnerIframe.tsx
import React, { useEffect, useRef } from 'react';
import { useAuthStore } from '@8386/shared-core';
import { callNative } from '@8386/native-bridge';

const PARTNER_ORIGIN = 'https://partner-app.com';

export default function PartnerIframe() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { token, userInfo } = useAuthStore();

  useEffect(() => {
    const handleIframeMessage = async (event: MessageEvent) => {
      // Bắt buộc xác thực nguồn gốc để tránh tấn công XSS chéo trang
      if (event.origin !== PARTNER_ORIGIN) return;

      const { type, requestId, action, params } = event.data;

      // 1. Cung cấp session cho đối tác
      if (type === 'GET_SESSION') {
        iframeRef.current?.contentWindow?.postMessage({
          type: 'SESSION_RESPONSE',
          requestId,
          data: { token, userInfo }
        }, PARTNER_ORIGIN);
      }

      // 2. Chuyển tiếp yêu cầu gọi App Native xuống Bridge
      if (type === 'CALL_NATIVE') {
        try {
          const result = await callNative(action, params);
          iframeRef.current?.contentWindow?.postMessage({
            type: 'NATIVE_RESPONSE',
            requestId,
            status: 'success',
            data: result
          }, PARTNER_ORIGIN);
        } catch (error) {
          iframeRef.current?.contentWindow?.postMessage({
            type: 'NATIVE_RESPONSE',
            requestId,
            status: 'error',
            error
          }, PARTNER_ORIGIN);
        }
      }
    };

    window.addEventListener('message', handleIframeMessage);
    return () => window.removeEventListener('message', handleIframeMessage);
  }, [token, userInfo]);

  return (
    <iframe
      ref={iframeRef}
      src={`${PARTNER_ORIGIN}/dashboard`}
      className="w-full h-full border-0"
      sandbox="allow-scripts allow-same-origin"
    />
  );
}
```

### Bước 2: Thư viện kết nối phía Đối Tác (SDK client)
Đối tác tích hợp file helper này vào code của họ để giao tiếp dễ dàng dưới dạng Promise:

```typescript
// partner-sdk.ts (Chạy bên phía web đối tác)
const HOST_ORIGIN = 'https://host-app-domain.com';
const pendingRequests: Record<string, { resolve: (data: any) => void; reject: (err: any) => void }> = {};

// Đăng ký nhận tin nhắn trả về từ Host
window.addEventListener('message', (event) => {
  if (event.origin !== HOST_ORIGIN) return;

  const { type, requestId, status, data, error } = event.data;
  const handler = pendingRequests[requestId];
  if (!handler) return;

  if (type === 'SESSION_RESPONSE' || type === 'NATIVE_RESPONSE') {
    if (status === 'error') {
      handler.reject(error);
    } else {
      handler.resolve(data);
    }
    delete pendingRequests[requestId];
  }
});

// Gửi yêu cầu lên Host App
export function requestHost(type: 'GET_SESSION' | 'CALL_NATIVE', payload: any = {}): Promise<any> {
  const requestId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  
  return new Promise((resolve, reject) => {
    pendingRequests[requestId] = { resolve, reject };
    window.parent.postMessage({
      type,
      requestId,
      ...payload
    }, HOST_ORIGIN);
  });
}

// Đối tác gọi sử dụng thực tế:
export async function getSessionAndScan() {
  try {
    // 1. Lấy thông tin phiên
    const session = await requestHost('GET_SESSION');
    console.log('User đăng nhập tại Host:', session.userInfo.fullName);

    // 2. Yêu cầu Host quét QR
    const qrResult = await requestHost('CALL_NATIVE', {
      action: 'scanQR',
      params: { prompt: 'Quét hóa đơn thanh toán' }
    });
    console.log('Kết quả quét QR:', qrResult.qrCode);
  } catch (error) {
    console.error('Lỗi tích hợp:', error);
  }
}
```
