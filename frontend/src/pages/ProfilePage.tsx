import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useAuthStore } from '../store/authStore';
import { getCrops, Crop } from '../services/priceService';
import { onboardUser } from '../services/authService';
import { HiArrowRightOnRectangle } from 'react-icons/hi2';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const [allCrops, setAllCrops] = useState<Crop[]>([]);
  const [userCropIds, setUserCropIds] = useState<number[]>(user?.crops || [1, 2, 3]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getCrops().then((c) => setAllCrops(c));
  }, []);

  const toggleCrop = (id: number) => {
    setUserCropIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSaveCrops = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const resp = await onboardUser({
        name: user.name || 'किसान भाई',
        district: user.district || 'Ballia',
        village: user.village || '',
        language: user.language || 'hindi',
        crop_ids: userCropIds,
      });
      updateUser(resp.user);
      toast.success('फसलें अपडेट हो गईं!');
    } catch {
      toast.error('सहेजने में समस्या आई।');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-kisan-mitti pb-24 font-devanagari select-none">
      <AppBar title="👤 मेरा खाता" />

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* User Card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-kisan-sand flex items-center gap-4">
          <div className="w-16 h-16 bg-kisan-green text-white rounded-2xl flex items-center justify-center text-3xl font-bold shadow-sm">
            {user?.name ? user.name[0] : '👨‍🌾'}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 leading-tight">
              {user?.name || 'किसान भाई'}
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              📞 +91 {user?.mobile || '9876543210'}
            </p>
            <p className="text-xs text-kisan-green font-bold mt-1">
              📍 {user?.village ? `${user.village}, ` : ''}{user?.district || 'बलिया'} ({user?.state || 'उत्तर प्रदेश'})
            </p>
          </div>
        </div>

        {/* Language Selection */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-kisan-sand space-y-2">
          <h3 className="font-bold text-gray-900 text-sm">भाषा बदलें (Select Language)</h3>
          <LanguageSwitcher />
        </div>

        {/* My Crops */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-kisan-sand space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-900 text-sm">मेरी फसलें</h3>
            <button
              onClick={handleSaveCrops}
              disabled={isSaving}
              className="text-xs font-bold text-kisan-green hover:underline"
            >
              {isSaving ? 'सहेजा जा रहा है...' : 'परिवर्तन सहेजें ✓'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {allCrops.map((c) => {
              const selected = userCropIds.includes(Number(c.id));
              return (
                <button
                  key={c.id}
                  onClick={() => toggleCrop(Number(c.id))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    selected
                      ? 'bg-kisan-green text-white border-kisan-green-dark shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}
                >
                  <span>{c.emoji}</span>
                  <span>{c.name_hi}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Info */}
        <div className="bg-white rounded-2xl p-4 border border-kisan-sand text-xs text-gray-500 space-y-1">
          <p className="font-bold text-gray-700">🌾 KisanSaathi App</p>
          <p>वर्जन 1.0.0 (PWA) • AKTU Startup Assessment</p>
          <p>डेटा स्रोत: Agmarknet (data.gov.in) एवं ICAR कृषि ज्ञानकोष</p>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full py-3.5 bg-red-50 text-red-600 border border-red-200 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:bg-red-100 transition-colors"
        >
          <HiArrowRightOnRectangle className="w-5 h-5" />
          लॉग आउट करें
        </button>
      </main>

      <BottomNav />
    </div>
  );
};
