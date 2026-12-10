// Status sesi di memori. Otentikasi dipegang oleh token JWT dari response login.
// Header "Authorization: Bearer <token>" disisipkan apiClient pada setiap request.
// Padanan SessionManager.kt.
export const sessionManager = {
  token: null as string | null,
  userId: null as string | null,
  fullName: null as string | null,

  isLoggedIn(): boolean {
    return !!this.token && this.token.trim().length > 0;
  },

  clear(): void {
    this.token = null;
    this.userId = null;
    this.fullName = null;
  },
};
