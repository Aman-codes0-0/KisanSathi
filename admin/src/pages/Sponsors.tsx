import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { HiPlus, HiTrash } from 'react-icons/hi2';

export const Sponsors: React.FC = () => {
  const [sponsors, setSponsors] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('fertiliser');
  const [adContent, setAdContent] = useState('');
  const [daysValid, setDaysValid] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSponsors = () => {
    axios
      .get('/api/v1/admin/sponsors')
      .then((res) => setSponsors(res.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadSponsors();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('/api/v1/admin/sponsors', {
        name,
        category,
        ad_content: adContent,
        days_valid: daysValid,
      });
      toast.success('Sponsor campaign activated!');
      setShowModal(false);
      setName('');
      setAdContent('');
      loadSponsors();
    } catch {
      toast.error('Failed to create sponsor');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`/api/v1/admin/sponsors/${id}`);
      toast.success('Campaign removed');
      setSponsors((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Monetization & Sponsors
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Agri-input brands, fertilizer manufacturers, and tractor financing partners
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 bg-kisan-green text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:bg-kisan-green-dark transition-colors"
        >
          <HiPlus className="w-4 h-4" />
          Add New Sponsor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sponsors.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start">
                <span className="bg-slate-100 text-slate-700 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase">
                  {s.category}
                </span>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="text-slate-400 hover:text-red-600 transition-colors"
                >
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>

              <h4 className="text-base font-bold text-slate-900 mt-2 font-devanagari">
                {s.name}
              </h4>
              <p className="text-xs text-slate-600 mt-2 font-devanagari leading-relaxed">
                "{s.ad_content || 'No text provided.'}"
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400">
              <span>Status: Active 🟢</span>
              <span>Valid: 30 days</span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">
                New Sponsor Campaign
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Brand / Company Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. IFFCO Nano Urea, Mahindra Tractors"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none bg-white"
                >
                  <option value="fertiliser">Fertilizer / Nutrients</option>
                  <option value="seeds">Certified Seeds</option>
                  <option value="equipment">Farm Equipment & Machinery</option>
                  <option value="bank">Crop Loan / Banking / Insurance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Ad Message (Hindi text for farmers)
                </label>
                <textarea
                  required
                  rows={3}
                  value={adContent}
                  onChange={(e) => setAdContent(e.target.value)}
                  placeholder="e.g. बेहतर उपज के लिए नैनो यूरिया का प्रयोग करें।"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none font-devanagari"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-kisan-green text-white font-bold text-xs rounded-xl shadow-sm hover:bg-kisan-green-dark"
              >
                {isSubmitting ? 'Saving...' : 'Activate Campaign'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

