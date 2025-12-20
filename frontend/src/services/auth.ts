import apiClient from '../lib/api';
import type { LoginData, RegisterData } from '../lib/validations';

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface AuthResponse {
  message: string;
  user: User;
}

export class AuthService {
  static async login(data: LoginData): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/login', data);
    const authResponse = response.data;
    
    // Store user data in localStorage
    if (authResponse.user) {
      localStorage.setItem('user', JSON.stringify(authResponse.user));
    }
    
    return authResponse;
  }

  static async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/register', data);
    const authResponse = response.data;
    
    // Store user data in localStorage
    if (authResponse.user) {
      localStorage.setItem('user', JSON.stringify(authResponse.user));
    }
    
    return authResponse;
  }

  static async logout(): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/logout');
    // Clear user data from localStorage
    localStorage.removeItem('user');
    return response.data;
  }

  static getCurrentUser(): User | null {
    try {
      if (typeof window !== 'undefined') {
        const userData = localStorage.getItem('user');
        if (userData) {
          return JSON.parse(userData);
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}