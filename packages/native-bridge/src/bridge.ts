/* ponytail: Native WebView Bridge abstraction. Known ceiling: synchronous return values require custom event callbacks. Upgrade path: implement MessageChannel/MessagePort for bi-directional structured streaming. */

declare global {
  interface Window {
    AndroidBridge?: {
      postMessage: (message: string) => void;
      startVoiceRecognition?: () => void;
    };
    webkit?: {
      messageHandlers?: {
        iOSBridge?: {
          postMessage: (message: unknown) => void;
        };
      };
    };
    onSpeechToTextResult?: (text: string) => void;
    __resolveNativeCall?: typeof handleNativeResponse;
  }
}

// Global registry for bridge callbacks to handle asynchronous responses from Native
const callbackRegistry: Record<
  string,
  { resolve: (data: unknown) => void; reject: (err: unknown) => void }
> = {};

export function callNative<T = unknown>(
  action: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const requestId = `${action}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const message = { requestId, action, params };

  return new Promise<T>((resolve, reject) => {
    callbackRegistry[requestId] = {
      resolve: resolve as (data: unknown) => void,
      reject: reject as (err: unknown) => void,
    };

    // iOS Bridge Integration
    if (window.webkit?.messageHandlers?.iOSBridge) {
      window.webkit.messageHandlers.iOSBridge.postMessage(message);
    }
    // Android Bridge Integration
    else if (window.AndroidBridge) {
      window.AndroidBridge.postMessage(JSON.stringify(message));
    }
    // Fallback/Mock for local browser testing
    else {
      console.warn(
        `[NativeBridge] Native context not detected. Action: ${action}`,
        params
      );
      setTimeout(() => {
        resolve({ mock: true, status: 'success', action } as T);
      }, 500);
    }
  });
}

// Called by native OS to supply callbacks
export function handleNativeResponse(
  requestId: string,
  data: unknown,
  error?: unknown
) {
  const handler = callbackRegistry[requestId];
  if (!handler) return;

  if (error) {
    handler.reject(error);
  } else {
    handler.resolve(data);
  }
  delete callbackRegistry[requestId];
}

// Speech to Text Bridge Wrapper
export function startNativeSpeechToText(
  onResult: (text: string) => void
): void {
  window.onSpeechToTextResult = onResult;

  if (window.AndroidBridge?.startVoiceRecognition) {
    window.AndroidBridge.startVoiceRecognition();
  } else {
    callNative<{ text?: string }>('startSpeechToText').then(
      res => {
        if (res?.text) onResult(res.text);
      },
      err => console.error('[SpeechToText] Native record error:', err)
    );
  }
}

// Export registration to window so Native OS can find it
if (typeof window !== 'undefined') {
  window.__resolveNativeCall = handleNativeResponse;
}
