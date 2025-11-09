export interface AuthResponse {
  isAuthenticated: boolean;
  message: string;
  token: string;
  expiresOn: Date;
}