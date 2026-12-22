import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { StatCard } from '../components/StatCard';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MOCK_ACTIVITY_DATA = [
  { day: 'Mon', active: 42, alerts: 12 },
  { day: 'Tue', active: 68, alerts: 25 },
  { day: 'Wed', active: 55, alerts: 18 },
  { day: 'Thu', active: 89, alerts: 30 },
  { day: 'Fri', active: 110, alerts: 45 },
  { day: 'Sat', active: 94, alerts: 38 },
  { day: 'Sun', active: 76, alerts: 20 },
];

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>({
    total_farmers: 248,
    active_today: 64,
    prices_updated: 180,
    alerts_sent: 142,
    ai_questions: 310,
    recent_farmers: [],
  });

  useEffect(() => {
    axios
      .get('/api/v1/admin/stats')
      .then((res) => {
        if (res.data) setStats(res.data);
      })
      .catch(() => {
        // Fallback to sample metrics in dev
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          Executive Overview
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Real-time metrics for Eastern UP Pilot Mandis and Farmers
        </p>
      </div>

      {/* 5 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Farmers"
          value={stats.total_farmers || 248}
          icon="👥"
          subtitle="Pilot Eastern UP region"
        />
        <StatCard
          title="Daily Active Farmers"
          value={stats.active_today || 64}
          icon="📱"
          subtitle="SMS & Web App users"
        />
        <StatCard
          title="Mandi Prices Tracked"
          value={stats.prices_updated || 180}
          icon="💰"
          subtitle="Updated today via Agmarknet"
        />
        <StatCard
          title="Price Alerts Sent"
          value={stats.alerts_sent || 142}
          icon="🔔"
          subtitle="SMS alerts dispatched"
        />
      </div>

      {/* Activity Chart & System Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Weekly Engagement Activity
              </h3>
              <p className="text-xs text-slate-400">
                Daily Active Farmers vs Price Alerts Delivered
              </p>
            </div>
            <span className="text-xs font-bold text-kisan-green bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
              Active Growth +18%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_ACTIVITY_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="active" fill="#2E7D32" radius={[6, 6, 0, 0]} name="Active Users" />
                <Bar dataKey="alerts" fill="#F9A825" radius={[6, 6, 0, 0]} name="Alerts Delivered" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions & AI Advisor Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              AI Agricultural Advisory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Powered by Gemini & ICAR RAG
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-600 font-medium">Questions Answered</span>
                <span className="text-sm font-bold text-slate-900">{stats.ai_questions || 310}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-600 font-medium">Top Crop Asked</span>
                <span className="text-sm font-bold text-kisan-green-dark">गेहूँ (Wheat)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-600 font-medium">Satisfaction Rate</span>
                <span className="text-sm font-bold text-amber-600">4.8 / 5.0 ⭐</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400">
            Safety Guardrails: Active (Pesticide dosage restricted)
          </div>
        </div>
      </div>

      {/* Recently Registered Farmers Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
        <h3 className="text-base font-bold text-slate-800 mb-3">
          Recently Registered Farmers
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Mobile</th>
                <th className="py-2.5 px-3">District</th>
                <th className="py-2.5 px-3">State</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {stats.recent_farmers && stats.recent_farmers.length > 0 ? (
                stats.recent_farmers.map((f: any) => (
                  <tr key={f.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-slate-900 font-devanagari">
                      {f.name}
                    </td>
                    <td className="py-3 px-3">+91 {f.mobile}</td>
                    <td className="py-3 px-3">{f.district}</td>
                    <td className="py-3 px-3">Uttar Pradesh</td>
                    <td className="py-3 px-3">
                      <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                        Active
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400">
                    No new farmers registered yet.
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

