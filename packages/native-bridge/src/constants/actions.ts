export const BRIDGE_ACTIONS = {
  SCAN_QR: 'scanQR',
  START_SPEECH_TO_TEXT: 'startSpeechToText',
  GET_LOCATION: 'getLocation',
  SHARE: 'share',
  CLOSE_WEBVIEW: 'closeWebview',
} as const;

export type BridgeAction = (typeof BRIDGE_ACTIONS)[keyof typeof BRIDGE_ACTIONS];
