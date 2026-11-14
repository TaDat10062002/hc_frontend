export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  role: string | null;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}
