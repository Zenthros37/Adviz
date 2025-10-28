export interface User {
  id: string;
  name: string;
  email: string;
  role: 'creator' | 'business';
  earnings: number;
  isVerified: boolean;
  bio?: string;
  profileImage?: string;
  joinedCampaigns?: string[];
  createdCampaigns?: string[];
  createdAt: string;
}

export interface Campaign {
  _id: string;
  brandId: string;
  brandName: string;
  title: string;
  platform: string;
  rewardRate: number;
  budget: number;
  budgetUsed: number;
  verifiedViews: number;
  category: string;
  startDate: string;
  endDate: string;
  status: 'live' | 'paused' | 'completed' | 'draft';
  description: string;
  requirements?: string;
  participants: string[];
  maxParticipants: number;
  tags: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  userId: string;
  campaignId: string;
  type: 'earning' | 'withdrawal' | 'refund';
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description: string;
  paymentMethod?: string;
  paymentDetails?: any;
  referenceId?: string;
  processedAt: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

