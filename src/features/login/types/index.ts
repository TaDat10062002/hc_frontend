export interface LoginRequest {
  email: string;
  password: string;
}
export interface ForgotPasswordRequest {
  email: string;
}
export interface ResetPasswordFields {
  newPassword: string;
  confirmPassword: string;
}
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
export interface AuthResponse {
  success: true;
  data: null;
  message: string;
}
export interface AuthErrorResponse {
  code?: string;
  message: string;
}
