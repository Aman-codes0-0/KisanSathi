import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { onboardUser } from '../services/authService';
import { getCrops, Crop } from '../services/priceService';
import { useAuthStore } from '../store/authStore';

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

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState('');
  const [district, setDistrict] = useState('Ballia');
  const [village, setVillage] = useState('');
  const [availableCrops, setAvailableCrops] = useState<Crop[]>([]);
  const [selectedCropIds, setSelectedCropIds] = useState<number[]>([1, 2, 3]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    getCrops()
      .then((data) => setAvailableCrops(data))
      .catch(() => {});
  }, []);

  const toggleCrop = (id: number) => {
    setSelectedCropIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('कृपया अपना नाम दर्ज करें।');
      return;
    }

    setIsLoading(true);
    try {
      const resp = await onboardUser({
        name,
        district,
        village,
        state: 'Uttar Pradesh',
        language: user?.language || 'hindi',
        crop_ids: selectedCropIds,
      });

      updateUser(resp.user);
      toast.success('प्रोफ़ाइल पूर्ण हुई!');
      navigate('/home');
    } catch {
      toast.error('प्रोफ़ाइल सहेजने में त्रुटि आई।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-kisan-mitti p-5 font-devanagari">
      <div className="max-w-md mx-auto pt-4 pb-12">
        <div className="mb-6">
          <span className="text-kisan-green font-bold text-xs tracking-wider uppercase">
            चरण 2/2 • प्रोफ़ाइल सेटअप
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mt-1">
            नमस्ते किसान भाई! 🙏
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            अपनी फसल और क्षेत्र बताएं जिससे आपको सटीक मंडी भाव और मौसम सलाह मिल सके।
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Personal Details */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-kisan-sand space-y-4">
            <h3 className="font-bold text-gray-800 text-sm border-b pb-2">
              व्यक्तिगत जानकारी
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                आपका पूरा नाम *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="उदा. रामलाल यादव"
                className="w-full px-3.5 py-2.5 rounded-xl border border-kisan-sand focus:border-kisan-green outline-none text-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  जिला *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-kisan-sand focus:border-kisan-green outline-none text-sm bg-white font-medium"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  गाँव / ब्लॉक
                </label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="उदा. बैरिया"
                  className="w-full px-3 py-2.5 rounded-xl border border-kisan-sand focus:border-kisan-green outline-none text-sm"
                />
              </div>
            </div>
          </div>

          {/* Crops Selection */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-kisan-sand">
            <h3 className="font-bold text-gray-800 text-sm mb-1">
              आप कौन-कौन सी फसलें उगाते हैं?
            </h3>
            <p className="text-[11px] text-gray-400 mb-3">
              (कम से कम एक फसल चुनें)
            </p>

            <div className="flex flex-wrap gap-2.5">
              {availableCrops.map((c) => {
                const isSelected = selectedCropIds.includes(Number(c.id));
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => toggleCrop(Number(c.id))}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-devanagari text-sm font-semibold transition-all border ${
                      isSelected
                        ? 'bg-kisan-green text-white border-kisan-green-dark shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>{c.emoji || '🌾'}</span>
                    <span>{c.name_hi}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="w-full py-4 bg-kisan-green disabled:bg-gray-300 text-white font-bold text-lg rounded-2xl shadow-lg transition-transform active:scale-98"
          >
            {isLoading ? 'सहेज रहे हैं...' : 'आगे बढ़ें ➔'}
          </button>
        </form>
      </div>
    </div>
  );
};
