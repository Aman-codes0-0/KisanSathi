import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { AppBar } from '../components/layout/AppBar';
import { PriceChart } from '../components/PriceChart';
import { MandiListItem } from '../components/MandiListItem';
import { LoadingShimmer } from '../components/LoadingShimmer';
import { getPriceTrend, getBestMandi, getCrops, Crop, BestMandiItem } from '../services/priceService';
import { createPriceAlert } from '../services/authService';
import { getCurrentCoordinates } from '../utils/geolocation';
import { HiBell, HiStar } from 'react-icons/hi2';

export const PriceDetailPage: React.FC = () => {
  const { cropId } = useParams<{ cropId: string }>();

  const [crop, setCrop] = useState<Crop | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [rankedMandis, setRankedMandis] = useState<BestMandiItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Alert modal state
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [targetPrice, setTargetPrice] = useState('2200');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [isSavingAlert, setIsSavingAlert] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const id = parseInt(cropId || '1');
        const allCrops = await getCrops();
        const found = allCrops.find((c) => Number(c.id) === id) || allCrops[0];
        setCrop(found);

        // Fetch coordinates and best mandi
        const coords = await getCurrentCoordinates();
        const best = await getBestMandi(id, coords.lat, coords.lng);
        setRankedMandis(best.ranked_mandis || []);

        // Fetch 30-day trend for top mandi
        const mandiId = best.ranked_mandis?.[0]?.mandi_id || 1;
        const trend = await getPriceTrend(id, mandiId, 30);
        setTrendData(trend.data || []);
      } catch (err: any) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [cropId]);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop) return;

    setIsSavingAlert(true);
    try {
      await createPriceAlert(Number(crop.id), parseFloat(targetPrice), direction);
      toast.success(`${crop.name_hi} के लिए भाव अलर्ट सेट हो गया!`);
      setShowAlertModal(false);
    } catch {
      toast.error('अलर्ट सेट नहीं हो सका।');
    } finally {
      setIsSavingAlert(false);
    }
  };

  const bestMandi = rankedMandis[0];

  return (
    <div className="min-h-screen bg-kisan-mitti pb-20 font-devanagari select-none">
      <AppBar
        title={`${crop?.name_hi || 'फसल'} — मंडी विश्लेषण`}
        showBack
        rightAction={
          <button
            onClick={() => setShowAlertModal(true)}
            className="flex items-center gap-1 bg-kisan-gold text-amber-950 font-bold px-3 py-1.5 rounded-full text-xs shadow-sm"
          >
            <HiBell className="w-4 h-4" />
            अलर्ट लगाएं
          </button>
        }
      />

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* Best Mandi Highlight */}
        {bestMandi && (
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-3xl p-5 shadow-md">
            <div className="flex items-center justify-between">
              <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                <HiStar className="w-3.5 h-3.5 text-yellow-200" />
                आज की सबसे अच्छी मंडी
              </span>
              <span className="text-2xl">{crop?.emoji || '🌾'}</span>
            </div>

            <div className="mt-3">
              <h2 className="text-2xl font-bold">{bestMandi.mandi_name}</h2>
              <p className="text-xs text-white/80">
                {bestMandi.district} जिला • आपसे ~{bestMandi.distance_km} किमी दूर
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/20 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-extrabold">
                  ₹{Number(bestMandi.modal_price).toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-white/80 ml-1">/क्विंटल</span>
              </div>
              <span className="text-xs bg-white text-amber-900 font-bold px-3 py-1.5 rounded-xl shadow-sm">
                सर्वाधिक भाव ⭐
              </span>
            </div>
          </div>
        )}

        {/* 30-Day Trend Chart */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-kisan-sand">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                30-दिन का भाव उतार-चढ़ाव
              </h3>
              <p className="text-xs text-gray-400">
                {crop?.name_hi} ({bestMandi?.mandi_name || 'मंडी'})
              </p>
            </div>
          </div>

          {isLoading ? <LoadingShimmer type="list" count={1} /> : <PriceChart data={trendData} />}
        </div>

        {/* Nearby Mandis List */}
        <div>
          <h3 className="font-bold text-gray-900 text-base mb-2.5">
            सभी नजदीकी मंडियों की तुलना
          </h3>

          {isLoading ? (
            <LoadingShimmer type="list" count={3} />
          ) : rankedMandis.length > 0 ? (
            <div className="space-y-2.5">
              {rankedMandis.map((m, idx) => (
                <MandiListItem
                  key={m.mandi_id || idx}
                  mandiName={m.mandi_name}
                  district={m.district}
                  modalPrice={Number(m.modal_price)}
                  priceChange={idx === 0 ? 30 : idx === 1 ? 0 : -20}
                  isBest={idx === 0}
                  distanceKm={m.distance_km}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 text-center text-gray-500 text-sm">
              मंडियों का विवरण लोड हो रहा है...
            </div>
          )}
        </div>
      </main>

      {/* Set Alert Bottom Sheet Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">
                🔔 {crop?.name_hi} भाव अलर्ट
              </h3>
              <button
                onClick={() => setShowAlertModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-500">
              जब भी {crop?.name_hi} का भाव आपके निर्धारित लक्ष्य तक पहुंचेगा, आपको तुरंत SMS अलर्ट मिलेगा।
            </p>

            <form onSubmit={handleCreateAlert} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  लक्ष्य भाव (₹/क्विंटल)
                </label>
                <div className="flex rounded-xl border-2 border-kisan-sand focus-within:border-kisan-green overflow-hidden">
                  <span className="bg-gray-100 px-3 py-3 font-bold text-gray-600">
                    ₹
                  </span>
                  <input
                    type="number"
                    required
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full px-3 py-2 text-lg font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  अलर्ट कब भेजें?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDirection('above')}
                    className={`py-2.5 rounded-xl font-bold text-sm border transition-all ${
                      direction === 'above'
                        ? 'bg-kisan-green text-white border-kisan-green-dark'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    भाव इससे ऊपर जाए ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection('below')}
                    className={`py-2.5 rounded-xl font-bold text-sm border transition-all ${
                      direction === 'below'
                        ? 'bg-kisan-orange text-white border-orange-700'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    भाव इससे नीचे आए ▼
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingAlert}
                  className="w-full py-3.5 bg-kisan-green text-white font-bold rounded-xl shadow-md active:scale-98 transition-transform"
                >
                  {isSavingAlert ? 'सहेजा जा रहा है...' : 'अलर्ट चालू करें'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
