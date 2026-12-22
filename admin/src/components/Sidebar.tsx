import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HiChartBar,
  HiCurrencyRupee,
  HiUsers,
  HiMegaphone,
  HiBellAlert,
} from 'react-icons/hi2';

export const Sidebar: React.FC = () => {
  const links = [
    { to: '/', label: 'Dashboard', icon: HiChartBar },
    { to: '/prices', label: 'Mandi Prices', icon: HiCurrencyRupee },
    { to: '/users', label: 'Farmers & Users', icon: HiUsers },
    { to: '/sponsors', label: 'Sponsors & Ads', icon: HiMegaphone },
    { to: '/alerts', label: 'Broadcast Alert', icon: HiBellAlert },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col justify-between p-4 shadow-xl select-none">
      <div>
        <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-slate-800">
          <div className="w-10 h-10 bg-kisan-green rounded-xl flex items-center justify-center text-xl shadow-md">
            🌾
          </div>
          <div>
            <h1 className="font-bold text-base tracking-wide text-white">
              KisanSaathi
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">
              Admin Control Center
            </p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-colors ${
                    isActive
                      ? 'bg-kisan-green text-white shadow-sm font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 bg-slate-800/60 rounded-xl text-xs text-slate-400 border border-slate-800">
        <p className="font-bold text-slate-300">AKTU Startup Project</p>
        <p className="mt-0.5 text-[11px]">System Status: Operational 🟢</p>
      </div>
    </aside>
  );
};

