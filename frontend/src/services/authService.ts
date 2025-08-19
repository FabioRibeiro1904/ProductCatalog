import api from './api';
import { 
  LoginDto, 
  RegisterDto, 
  AuthResponse, 
  ApiResponse 
} from '../types';

export const authService = {
  async login(credentials: LoginDto): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<any>>('/auth/login', credentials);
    if (response.data.success && response.data.data) {
      const data = response.data.data;
      
      const user = {
        id: parseInt(data.userId || '0'),
        username: data.username,
        email: data.email || '',
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        role: data.role,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      
      const authData: AuthResponse = {
        user,
        token: data.token,
        expiresAt: data.expiresAt
      };
      
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData.user));
      return authData;
    }
    throw new Error(response.data.message || 'Login failed');
  },

  async register(userData: RegisterDto): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<any>>('/auth/register', userData);
    if (response.data.success && response.data.data) {
      const data = response.data.data;
      
      const user = {
        id: parseInt(data.userId || '0'),
        username: data.username,
        email: data.email || '',
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        role: data.role,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      
      const authData: AuthResponse = {
        user,
        token: data.token,
        expiresAt: data.expiresAt
      };
      
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData.user));
      return authData;
    }
    throw new Error(response.data.message || 'Registration failed');
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  clearCorruptedData(): void {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userStr === 'undefined' || token === 'undefined') {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined') {
      return null;
    }
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      localStorage.removeItem('user');
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};
