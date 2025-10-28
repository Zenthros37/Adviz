import axios from 'axios';
import toast from 'react-hot-toast';
import { User, AuthResponse, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Only show toast for non-401 errors to avoid duplicate messages
    if (error.response?.status !== 401) {
      const message = error.response?.data?.message || 'An error occurred';
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: async (userData: {
    name: string;
    email: string;
    password: string;
    role: 'creator' | 'business';
  }): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials: {
    email: string;
    password: string;
  }): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (userData: Partial<User>): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
};

export const campaignAPI = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    platform?: string;
    minReward?: number;
    maxReward?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<{ campaigns: any[]; pagination: any }>> => {
    const response = await api.get('/campaigns', { params });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<{ campaign: any }>> => {
    const response = await api.get(`/campaigns/${id}`);
    return response.data;
  },

  create: async (campaignData: any): Promise<ApiResponse<{ campaign: any }>> => {
    const response = await api.post('/campaigns', campaignData);
    return response.data;
  },

  update: async (id: string, campaignData: any): Promise<ApiResponse<{ campaign: any }>> => {
    const response = await api.put(`/campaigns/${id}`, campaignData);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/campaigns/${id}`);
    return response.data;
  },

  getUserCampaigns: async (): Promise<ApiResponse<{ campaigns: any[] }>> => {
    const response = await api.get('/campaigns/my-campaigns');
    return response.data;
  },
};

export const creatorAPI = {
  joinCampaign: async (campaignId: string): Promise<ApiResponse<{ campaign: any }>> => {
    const response = await api.post(`/creator/join/${campaignId}`);
    return response.data;
  },

  leaveCampaign: async (campaignId: string): Promise<ApiResponse> => {
    const response = await api.post(`/creator/leave/${campaignId}`);
    return response.data;
  },

  getMyCampaigns: async (): Promise<ApiResponse<{ campaigns: any[] }>> => {
    const response = await api.get('/creator/my-campaigns');
    return response.data;
  },

  getEarnings: async (period?: string): Promise<ApiResponse<any>> => {
    const response = await api.get('/creator/earnings', { params: { period } });
    return response.data;
  },

  requestWithdrawal: async (withdrawalData: {
    amount: number;
    paymentMethod: string;
    paymentDetails: any;
  }): Promise<ApiResponse<{ transaction: any }>> => {
    const response = await api.post('/creator/withdraw', withdrawalData);
    return response.data;
  },

  getWithdrawalHistory: async (): Promise<ApiResponse<{ withdrawals: any[] }>> => {
    const response = await api.get('/creator/withdrawals');
    return response.data;
  },
};

export const analyticsAPI = {
  getDashboardStats: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  getBusinessAnalytics: async (period?: string): Promise<ApiResponse<any>> => {
    const response = await api.get('/analytics/business/me', { params: { period } });
    return response.data;
  },

  getCreatorAnalytics: async (period?: string): Promise<ApiResponse<any>> => {
    const response = await api.get('/analytics/creator/me', { params: { period } });
    return response.data;
  },
};

export default api;

