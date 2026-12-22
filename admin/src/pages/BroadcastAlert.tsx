import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { HiPaperAirplane } from 'react-icons/hi2';

export const BroadcastAlert: React.FC = () => {
  const [district, setDistrict] = useState('All');
  const [channel, setChannel] = useState('sms');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter a message to broadcast');
      return;
    }

    setIsSending(true);
    try {
      const res = await axios.post('/api/v1/admin/broadcast', {
        district: district === 'All' ? null : district,
        channel,
        message,
      });

      toast.success(res.data.message || 'Broadcast message dispatched!');
      setMessage('');
    } catch {
      toast.error('Failed to send broadcast');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          Broadcast Alert Dispatcher
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Send urgent weather warnings or mandi price announcements via SMS / WhatsApp
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
        <form onSubmit={handleBroadcast} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Target District
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none bg-slate-50 font-semibold"
              >
                <option value="All">📢 All Registered Farmers</option>
                {['Ballia', 'Gorakhpur', 'Varanasi', 'Azamgarh', 'Deoria', 'Jaunpur', 'Mirzapur', 'Ghazipur'].map((d) => (
                  <option key={d} value={d}>
                    {d} District Only
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Delivery Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none bg-slate-50 font-semibold"
              >
                <option value="sms">SMS Text Message</option>
                <option value="whatsapp">WhatsApp Message</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-slate-600">
                Message Content (Hindi recommended)
              </label>
              <span className="text-[11px] text-slate-400">
                {message.length}/160 characters (1 SMS segment)
              </span>
            </div>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="उदा: ⚠️ किसान साथी सूचना: अगले 24 घंटों में भारी बारिश की चेतावनी। कृपया कटी हुई फसल को तुरंत सुरक्षित स्थान पर रखें।"
              className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none font-devanagari focus:border-kisan-green bg-slate-50"
            />
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
            ⚠️ <strong>Notice:</strong> This action will send an immediate SMS/notification to all matching farmers registered in the system.
          </div>

          <button
            type="submit"
            disabled={isSending || !message.trim()}
            className="inline-flex items-center gap-2 bg-kisan-green text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md hover:bg-kisan-green-dark transition-colors disabled:bg-slate-300"
          >
            <HiPaperAirplane className="w-4 h-4" />
            {isSending ? 'Dispatching broadcast...' : 'Send Broadcast Now'}
          </button>
        </form>
      </div>
    </div>
  );
};

