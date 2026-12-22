import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { HiArrowPath } from 'react-icons/hi2';

export const ManagePrices: React.FC = () => {
  const [district, setDistrict] = useState('Ballia');
  const [crop, setCrop] = useState('गेहूँ');
  const [prices, setPrices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPrices = () => {
    setIsLoading(true);
    axios
      .get(`/api/v1/prices?crop_hi=${crop}&district=${district}`)
      .then((res) => {
        setPrices(res.data.prices || []);
      })
      .catch(() => {
        toast.error('Failed to load prices');
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchPrices();
  }, [district, crop]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Mandi Price Database
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor, inspect and manage daily wholesale market arrivals
          </p>
        </div>

        <button
          onClick={fetchPrices}
          className="inline-flex items-center gap-1.5 bg-kisan-green text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-kisan-green-dark transition-colors self-start sm:self-auto"
        >
          <HiArrowPath className="w-4 h-4" />
          Refresh Prices
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-wrap gap-4 items-center">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            District
          </label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 outline-none"
          >
            {['Ballia', 'Gorakhpur', 'Varanasi', 'Azamgarh', 'Deoria', 'Jaunpur', 'Mirzapur', 'Ghazipur'].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            Crop
          </label>
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 outline-none font-devanagari"
          >
            {['गेहूँ', 'धान', 'आलू', 'प्याज', 'टमाटर', 'गन्ना', 'मक्का', 'सरसों'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase font-bold">
              <tr>
                <th className="py-3 px-4">Mandi Name</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4">Crop</th>
                <th className="py-3 px-4">Min Price</th>
                <th className="py-3 px-4">Max Price</th>
                <th className="py-3 px-4">Modal Price</th>
                <th className="py-3 px-4">Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading mandi prices...
                  </td>
                </tr>
              ) : prices.length > 0 ? (
                prices.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-900">{p.mandi_name}</td>
                    <td className="py-3 px-4">{p.district}</td>
                    <td className="py-3 px-4 font-devanagari font-semibold">
                      {p.crop_hi} ({p.crop_en})
                    </td>
                    <td className="py-3 px-4">₹{p.min_price || '--'}</td>
                    <td className="py-3 px-4">₹{p.max_price || '--'}</td>
                    <td className="py-3 px-4 font-extrabold text-kisan-green-dark">
                      ₹{p.modal_price}
                    </td>
                    <td className="py-3 px-4">{p.unit || 'quintal'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No prices found for selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

