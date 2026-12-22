import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { AppBar } from '../components/layout/AppBar';
import { BottomNav } from '../components/layout/BottomNav';
import { AlertCard } from '../components/AlertCard';
import { LoadingShimmer } from '../components/LoadingShimmer';
import { getMyPriceAlerts, updatePriceAlert, deletePriceAlert, createPriceAlert } from '../services/authService';
import { getCrops, Crop } from '../services/priceService';
import { HiPlus } from 'react-icons/hi2';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New alert modal
  const [showModal, setShowModal] = useState(false);
  const [selectedCropId, setSelectedCropId] = useState<number>(1);
  const [targetPrice, setTargetPrice] = useState('2200');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAlerts = async () => {
    setIsLoading(true);
    try {
      const data = await getMyPriceAlerts();
      setAlerts(data);
    } catch (err: any) {
      toast.error('अलर्ट लोड नहीं हो सके।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
    getCrops().then((c) => {
      setCrops(c);
      if (c.length > 0) setSelectedCropId(Number(c[0].id));
    });
  }, []);

  const handleToggle = async (id: number, currentActive: boolean) => {
    try {
      await updatePriceAlert(id, !currentActive);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, active: !currentActive } : a))
      );
      toast.success(!currentActive ? 'अलर्ट चालू हो गया' : 'अलर्ट बंद किया गया');
    } catch {
      toast.error('अपडेट विफल हुआ।');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePriceAlert(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      toast.success('अलर्ट हटा दिया गया।');
    } catch {
      toast.error('हटाने में समस्या आई।');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createPriceAlert(selectedCropId, parseFloat(targetPrice), direction);
      toast.success('नया भाव अलर्ट सेट हो गया!');
      setShowModal(false);
      loadAlerts();
    } catch {
      toast.error('अलर्ट सेट नहीं हो सका।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-kisan-mitti pb-24 font-devanagari select-none">
      <AppBar
        title="🔔 भाव अलर्ट"
        subtitle="मंडी भाव सूचनाएं"
        rightAction={
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 bg-kisan-gold text-amber-950 font-bold px-3 py-1.5 rounded-full text-xs shadow-sm"
          >
            <HiPlus className="w-4 h-4" />
            नया अलर्ट
          </button>
        }
      />

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 border border-kisan-sand shadow-sm text-xs text-gray-600 leading-relaxed">
          💡 जैसे ही आपकी चुनी हुई फसल का मंडी भाव आपके तय लक्ष्य तक पहुंचेगा, आपके पंजीकृत मोबाइल नंबर पर सीधा SMS संदेश प्राप्त होगा।
        </div>

        <div>
          <h3 className="font-bold text-gray-900 text-base mb-3">
            सक्रिय अलर्ट सूची ({alerts.length})
          </h3>

          {isLoading ? (
            <LoadingShimmer type="list" count={2} />
          ) : alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((a) => (
                <AlertCard
                  key={a.id}
                  id={a.id}
                  cropEmoji={a.crop_emoji || '🌾'}
                  cropNameHi={a.crop_name_hi}
                  targetPrice={a.target_price}
                  direction={a.direction}
                  active={a.active}
                  onToggleActive={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 text-center border border-kisan-sand space-y-3">
              <span className="text-4xl inline-block">🔕</span>
              <h4 className="font-bold text-gray-800 text-base">
                कोई अलर्ट सेट नहीं है
              </h4>
              <p className="text-xs text-gray-500">
                जब भाव ऊपर या नीचे जाए तो सूचना पाने के लिए नया अलर्ट जोड़ें।
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-1.5 bg-kisan-green text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md"
              >
                <HiPlus className="w-4 h-4" />
                नया अलर्ट बनाएं
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Modal create alert */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">नया भाव अलर्ट</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  फसल चुनें
                </label>
                <select
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(parseInt(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-kisan-sand bg-white text-base font-bold outline-none"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name_hi} ({c.name_en})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  लक्ष्य भाव (₹/क्विंटल)
                </label>
                <input
                  type="number"
                  required
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-kisan-sand text-lg font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  अलर्ट स्थिति
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDirection('above')}
                    className={`py-2 rounded-xl font-bold text-xs border ${
                      direction === 'above'
                        ? 'bg-kisan-green text-white border-kisan-green-dark'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    भाव ऊपर जाए ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection('below')}
                    className={`py-2 rounded-xl font-bold text-xs border ${
                      direction === 'below'
                        ? 'bg-kisan-orange text-white border-orange-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    भाव नीचे आए ▼
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-kisan-green text-white font-bold rounded-xl shadow-md active:scale-98 transition-transform"
              >
                {isSubmitting ? 'सेव हो रहा है...' : 'अलर्ट सेव करें'}
              </button>
            </form>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

