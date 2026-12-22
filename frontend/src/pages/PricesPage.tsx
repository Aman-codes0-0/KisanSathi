import React from 'react';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { PriceCard } from '../components/PriceCard';
import { CropChip } from '../components/CropChip';
import { LoadingShimmer } from '../components/LoadingShimmer';
import { usePrices } from '../hooks/usePrices';
import { MandiPriceItem } from '../services/priceService';

const DISTRICTS = [
  'Ballia',
  'Gorakhpur',
  'Varanasi',
  'Azamgarh',
  'Deoria',
  'Jaunpur',
  'Mirzapur',
  'Ghazipur',
  'Basti',
  'Maharajganj',
];

export const PricesPage: React.FC = () => {
  const {
    crops,
    selectedCrop,
    selectedDistrict,
    prices,
    isLoading,
    setSelectedCrop,
    setSelectedDistrict,
  } = usePrices();

  return (
    <div className="min-h-screen bg-kisan-mitti pb-24 font-devanagari select-none">
      <AppBar title="💰 मंडी भाव" subtitle={`${selectedDistrict} ज़िला`} />

      <main className="max-w-md mx-auto px-4 pt-3 space-y-4">
        {/* District Selector */}
        <div className="flex items-center justify-between bg-white rounded-2xl p-3 border border-kisan-sand shadow-sm">
          <span className="text-xs font-bold text-gray-700">ज़िला चुनें:</span>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="font-devanagari font-bold text-sm text-kisan-green-dark outline-none bg-transparent cursor-pointer"
          >
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Horizontal Crop Selection Chips */}
        <div>
          <p className="text-xs text-gray-500 font-semibold mb-2">फसल चुनें:</p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
            {crops.map((c) => (
              <CropChip
                key={c.id}
                emoji={c.emoji || '🌾'}
                nameHi={c.name_hi}
                selected={selectedCrop?.id === c.id}
                onClick={() => setSelectedCrop(c)}
              />
            ))}
          </div>
        </div>

        {/* Mandi Price Listings */}
        <div>
          <div className="flex justify-between items-center mb-2.5">
            <h3 className="font-bold text-gray-900 text-base">
              {selectedCrop?.name_hi || 'फसल'} के ताजा भाव ({selectedDistrict})
            </h3>
            <span className="text-xs text-gray-400 font-medium">
              {prices.length} मंडियां
            </span>
          </div>

          {isLoading ? (
            <LoadingShimmer count={3} />
          ) : prices.length > 0 ? (
            <div className="space-y-3">
              {prices.map((p: MandiPriceItem, idx: number) => (
                <PriceCard
                  key={p.id || idx}
                  cropId={Number(selectedCrop?.id || 1)}
                  cropEmoji={p.emoji || selectedCrop?.emoji || '🌾'}
                  cropNameHi={p.crop_hi || selectedCrop?.name_hi || 'गेहूँ'}
                  mandiName={p.mandi_name}
                  price={Number(p.modal_price)}
                  priceChange={idx === 0 ? 30 : idx === 1 ? -15 : 0}
                  isBest={idx === 0}
                  distanceKm={p.distance_km || (idx + 1) * 9}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-500 text-sm border border-kisan-sand">
              इस जिले में अभी भाव उपलब्ध नहीं हैं। कृपया अन्य जिला चुनें।
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};
