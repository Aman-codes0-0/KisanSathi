import { api } from './api';

export interface WeatherDay {
  date: string;
  temp_max: number;
  temp_min: number;
  weather_desc: string;
  weather_desc_hi: string;
  icon_emoji: string;
  humidity: number;
  wind_speed: number;
  rain_mm?: number;
}

export interface WeatherAlert {
  type: string;
  message_hi: string;
  severity?: string;
}

export interface WeatherData {
  district: string;
  coordinates: { lat: number; lng: number };
  forecast: WeatherDay[];
  alerts: WeatherAlert[];
  farming_tip: string;
}

export const getWeather = async (
  lat: number,
  lng: number,
  district?: string
): Promise<WeatherData> => {
  const response = await api.get<WeatherData>('/weather', {
    params: { lat, lng, district },
  });
  return response.data;
};
