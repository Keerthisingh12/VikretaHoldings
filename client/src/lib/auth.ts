import { apiRequest } from "./queryClient";

export interface AuthUser {
  id: string;
  username: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await apiRequest("POST", "/api/auth/login", { username, password });
    const data = await response.json();
    
    // Store token in localStorage
    localStorage.setItem("authToken", data.token);
    
    return data;
  },

  async logout(): Promise<void> {
    localStorage.removeItem("authToken");
  },

  async verifyToken(): Promise<AuthUser | null> {
    const token = localStorage.getItem("authToken");
    if (!token) return null;

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        localStorage.removeItem("authToken");
        return null;
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      localStorage.removeItem("authToken");
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem("authToken");
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("authToken");
  },
};
