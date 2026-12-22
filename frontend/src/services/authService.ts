import { api } from './api';

export interface User {
  id: number | string;
  mobile: string;
  name?: string;
  district?: string;
  village?: string;
  state?: string;
  crops?: number[];
  language?: string;
}

export interface SendOtpResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export interface VerifyOtpResponse {
  access_token: string;
  token_type: string;
  is_new_user: boolean;
  user: User;
}

export interface OnboardData {
  name: string;
  district: string;
  village?: string;
  state?: string;
  language?: string;
  crop_ids: number[];
}

export const sendOtp = async (mobile: string): Promise<SendOtpResponse> => {
  const response = await api.post<SendOtpResponse>('/auth/send-otp', { mobile });
  return response.data;
};

export const verifyOtp = async (mobile: string, otp: string): Promise<VerifyOtpResponse> => {
  const response = await api.post<VerifyOtpResponse>('/auth/verify-otp', { mobile, otp });
  return response.data;
};

export const onboardUser = async (data: OnboardData): Promise<{ success: boolean; user: User }> => {
  const response = await api.post<{ success: boolean; user: User }>('/auth/onboard', data);
  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};

// Price Alerts APIs
export interface PriceAlertItem {
  id: number;
  crop_id: number;
  crop_name_hi: string;
  crop_name_en?: string;
  crop_emoji?: string;
  target_price: number;
  direction: 'above' | 'below';
  active: boolean;
}

export const getMyPriceAlerts = async (): Promise<PriceAlertItem[]> => {
  const response = await api.get<PriceAlertItem[]>('/alerts');
  return response.data;
};

export const createPriceAlert = async (
  crop_id: number,
  target_price: number,
  direction: string
): Promise<any> => {
  const response = await api.post('/alerts/price', {
    crop_id,
    target_price,
    direction,
  });
  return response.data;
};

export const updatePriceAlert = async (
  id: number,
  active: boolean,
  target_price?: number
): Promise<any> => {
  const response = await api.put(`/alerts/${id}`, { active, target_price });
  return response.data;
};

export const deletePriceAlert = async (id: number): Promise<any> => {
  const response = await api.delete(`/alerts/${id}`);
  return response.data;
};
