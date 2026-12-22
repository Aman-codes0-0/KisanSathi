import { useEffect, useCallback } from 'react';
import { getCrops, getPrices } from '../services/priceService';
import { usePriceStore } from '../store/priceStore';

export function usePrices() {
  const {
    crops,
    selectedCrop,
    selectedDistrict,
    prices,
    setCrops,
    setSelectedCrop,
    setSelectedDistrict,
    setPrices,
    setLoading,
    setError,
    isLoading,
    error,
  } = usePriceStore();

  // Load crop categories
  const loadCrops = useCallback(async () => {
    try {
      const data = await getCrops();
      setCrops(data);
      if (data.length > 0 && !selectedCrop) {
        setSelectedCrop(data[0]);
      }
    } catch {
      setError('फसल सूची लोड नहीं हो सकी।');
    }
  }, [setCrops, selectedCrop, setSelectedCrop, setError]);

  // Load today's prices
  const loadPrices = useCallback(async () => {
    if (!selectedCrop) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getPrices(selectedCrop.name_hi, selectedDistrict, selectedCrop.id);
      setPrices(data.prices || []);
    } catch {
      setError('भाव लोड नहीं हो सके।');
    } finally {
      setLoading(false);
    }
  }, [selectedCrop, selectedDistrict, setPrices, setLoading, setError]);

  useEffect(() => {
    if (crops.length === 0) {
      loadCrops();
    }
  }, [crops.length, loadCrops]);

  useEffect(() => {
    if (selectedCrop) {
      loadPrices();
    }
  }, [selectedCrop, selectedDistrict, loadPrices]);

  return {
    crops,
    selectedCrop,
    selectedDistrict,
    prices,
    isLoading,
    error,
    setSelectedCrop,
    setSelectedDistrict,
    refreshPrices: loadPrices,
  };
}
