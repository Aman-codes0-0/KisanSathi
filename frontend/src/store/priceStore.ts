import { create } from 'zustand';
import { Crop, MandiPriceItem } from '../services/priceService';

interface PriceState {
  crops: Crop[];
  selectedDistrict: string;
  selectedCrop: Crop | null;
  prices: MandiPriceItem[];
  isLoading: boolean;
  error: string | null;
  setCrops: (crops: Crop[]) => void;
  setSelectedDistrict: (district: string) => void;
  setSelectedCrop: (crop: Crop | null) => void;
  setPrices: (prices: MandiPriceItem[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const usePriceStore = create<PriceState>((set) => ({
  crops: [],
  selectedDistrict: 'Ballia',
  selectedCrop: null,
  prices: [],
  isLoading: false,
  error: null,

  setCrops: (crops) => set({ crops }),
  setSelectedDistrict: (district) => set({ selectedDistrict: district }),
  setSelectedCrop: (crop) => set({ selectedCrop: crop }),
  setPrices: (prices) => set({ prices }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      crops: [],
      selectedDistrict: 'Ballia',
      selectedCrop: null,
      prices: [],
      isLoading: false,
      error: null,
    }),
}));
