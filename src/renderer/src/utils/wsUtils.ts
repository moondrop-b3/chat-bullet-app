const WS_CONNECT_TIMEOUT_MS = 5000;

export function testWsConnection(wsUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => {
      ws.close();
      reject(new Error("接続タイムアウト（5秒）"));
    }, WS_CONNECT_TIMEOUT_MS);
    ws.onopen = () => {
      clearTimeout(timer);
      ws.close();
      resolve();
    };
    ws.onerror = () => {
      clearTimeout(timer);
      reject(new Error("接続できませんでした。ホストが起動しているか確認してください"));
    };
  });
}
