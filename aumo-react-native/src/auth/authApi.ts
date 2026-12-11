import { apiClient } from '../network/apiClient';

// rememberMe juga dipakai backend untuk menentukan apakah cookie sesi (jalur web)
// persisten; tidak berpengaruh ke mobile karena mobile memakai token JWT dari field
// "token". isMobileClient WAJIB true: backend memakai flag ini untuk memilih jalur JWT
// (response berisi "token", tanpa cookie). Bila false, field "token" tidak dikirim.
// userAgent opsional: backend jatuh balik ke header User-Agent HTTP bila kosong.
export type LoginRequest = {
  email: string;
  password: string;
  rememberMe: boolean;
  isMobileClient: true;
  operatingSystem: string;
};

// userId, fullName, dan token HANYA ada saat success true; kredensial salah atau akun
// terkunci hanya mengembalikan success false beserta message.
export type LoginResponse = {
  success: boolean;
  message: string;
  userId?: string | null;
  fullName?: string | null;
  token?: string | null;
};

export const authApi = {
  login: (request: LoginRequest) => apiClient.post('/api/v1/auth/login', request),
  me: () => apiClient.get('/api/v1/auth/me'),
  logout: () => apiClient.post('/api/v1/auth/logout'),
};
