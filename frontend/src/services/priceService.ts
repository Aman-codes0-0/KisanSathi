import { api } from './api';

export interface Crop {
  id: number;
  name_hi: string;
  name_en: string;
  emoji: string;
  category?: string;
}

export interface MandiPriceItem {
  id?: number;
  mandi_name: string;
  district: string;
  crop_hi: string;
  crop_en: string;
  emoji?: string;
  modal_price: number;
  min_price?: number;
  max_price?: number;
  unit?: string;
  date?: string;
  distance_km?: number;
}

export interface PricesResponse {
  crop_hi: string;
  district: string;
  total_mandis: number;
  prices: MandiPriceItem[];
}

export interface PriceTrendPoint {
  date: string;
  modal_price: number;
  min_price?: number;
  max_price?: number;
  mandi_name?: string;
  crop_hi?: string;
}

export interface PriceTrendResponse {
  crop_id: number;
  mandi_id: number;
  days: number;
  data: PriceTrendPoint[];
}

export interface BestMandiItem {
  mandi_id: number;
  mandi_name: string;
  district: string;
  modal_price: number;
  date?: string;
  distance_km: number;
  latitude?: number;
  longitude?: number;
}

export interface BestMandiResponse {
  crop_id: number;
  user_location: { lat: number; lng: number };
  ranked_mandis: BestMandiItem[];
}

export const getCrops = async (): Promise<Crop[]> => {
  const response = await api.get<Crop[]>('/prices/crops');
  return response.data;
};

export const getPrices = async (
  cropHi?: string,
  district?: string,
  cropId?: number
): Promise<PricesResponse> => {
  const response = await api.get<PricesResponse>('/prices', {
    params: { crop_hi: cropHi, district, crop_id: cropId },
  });
  return response.data;
};

export const getPriceTrend = async (
  cropId: number,
  mandiId: number,
  days = 30
): Promise<PriceTrendResponse> => {
  const response = await api.get<PriceTrendResponse>('/prices/trend', {
    params: { crop_id: cropId, mandi_id: mandiId, days },
  });
  return response.data;
};

export const getBestMandi = async (
  cropId: number,
  lat: number,
  lng: number
): Promise<BestMandiResponse> => {
  const response = await api.get<BestMandiResponse>('/prices/best-mandi', {
    params: { crop_id: cropId, lat, lng },
  });
  return response.data;
};
