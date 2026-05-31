/**
 * SessionManager.ts
 * 
 * Handles real-time session monitoring via WebSockets.
 * If the user logs in on another device, this will receive a "logout" message
 * and instantly clear the local session WITHOUT showing alert.
 */

export class SessionManager {
  private static socket: WebSocket | null = null;


  static init() {
    if (this.socket) return;

    const userData = localStorage.getItem('user');
    if (!userData) return;

    const { token } = JSON.parse(userData);
    if (!token) return;

    // WebSocket URL
    const wsUrl = import.meta.env.VITE_WS_URL + '/ws/notifications';

    console.log('[SessionManager] Connecting to session monitor...');

    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.log('[SessionManager] Connected. Authenticating...');

      this.socket?.send(
        JSON.stringify({
          token,
        })
      );
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'logout') {
          console.warn(
            '[SessionManager] Logged out from another device:',
            data.message
          );

          this.handleLogout();
        } 
        else if (data.type === 'ping') {
          // Keep-alive from server
          // (Optional: respond with pong if needed)
        }

      } catch (err) {
        console.error(
          '[SessionManager] Error parsing message:',
          err
        );
      }
    };

    this.socket.onclose = () => {
      console.log('[SessionManager] Disconnected.');

      this.socket = null;

      // Reconnect after 5 seconds if still logged in
      setTimeout(() => this.init(), 5000);
    };

    this.socket.onerror = (err) => {
      console.error(
        '[SessionManager] WebSocket error:',
        err
      );
    };
  }

  /**
   * Silent logout (no alert)
   */
  private static handleLogout() {
    console.log('[SessionManager] Performing silent logout...');

    // Clear session
    localStorage.removeItem('user');
    localStorage.removeItem('token');

    // Close socket safely
    this.close();

    // Redirect silently
    window.location.replace('/login');
  }

  /**
   * Close socket manually
   */
  static close() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}