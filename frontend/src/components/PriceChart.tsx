import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatDateHi, formatPrice } from '../utils/formatPrice';

interface PriceChartProps {
  data: Array<{
    date: string;
    modal_price: number;
    mandi_name?: string;
  }>;
}

export const PriceChart: React.FC<PriceChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400 font-devanagari text-sm">
        पर्याप्त मूल्य डेटा उपलब्ध नहीं है।
      </div>
    );
  }

  // Format data for chart
  const formattedData = data.map((d) => ({
    ...d,
    displayDate: formatDateHi(d.date),
    price: Number(d.modal_price),
  }));

  return (
    <div className="w-full h-56 -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E0D7C6" vertical={false} />
          <XAxis
            dataKey="displayDate"
            tick={{ fill: '#616161', fontSize: 11, fontFamily: 'Noto Sans Devanagari' }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#616161', fontSize: 11, fontFamily: 'Noto Sans Devanagari' }}
            tickLine={false}
            axisLine={false}
            domain={['auto', 'auto']}
            tickFormatter={(val) => `₹${val}`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="bg-white p-2.5 rounded-xl shadow-lg border border-kisan-sand font-devanagari text-xs">
                    <p className="text-gray-500">{item.date}</p>
                    <p className="font-bold text-sm text-kisan-green-dark">
                      {formatPrice(item.price)}/क्विंटल
                    </p>
                    {item.mandi_name && (
                      <p className="text-gray-600 mt-0.5">{item.mandi_name}</p>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#2E7D32"
            strokeWidth={3}
            dot={{ fill: '#F9A825', r: 4, stroke: '#FFFFFF', strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: '#1B5E20' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

