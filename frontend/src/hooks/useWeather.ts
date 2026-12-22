import { useState, useEffect, useCallback } from 'react';
import { getWeather, WeatherData } from '../services/weatherService';
import { getCurrentCoordinates } from '../utils/geolocation';
import { useAuthStore } from '../store/authStore';

export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((s) => s.user);

  const loadWeather = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const coords = await getCurrentCoordinates();
      const district = user?.district || 'Ballia';
      const weatherData = await getWeather(coords.lat, coords.lng, district);
      setData(weatherData);
    } catch (err: any) {
      setError('मौसम की जानकारी प्राप्त नहीं हो सकी।');
    } finally {
      setIsLoading(false);
    }
  }, [user?.district]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  return {
    weather: data,
    isLoading,
    error,
    refreshWeather: loadWeather,
  };
}

