import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HiHome,
  HiShoppingBag,
  HiSun,
  HiChatBubbleLeftEllipsis,
  HiBell,
} from 'react-icons/hi2';

export const BottomNav: React.FC = () => {
  const navItems = [
    { to: '/home', label: 'होम', icon: HiHome },
    { to: '/prices', label: 'मंडी भाव', icon: HiShoppingBag },
    { to: '/weather', label: 'मौसम', icon: HiSun },
    { to: '/advisory', label: 'सलाहकार', icon: HiChatBubbleLeftEllipsis },
    { to: '/alerts', label: 'अलर्ट', icon: HiBell },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-kisan-sand shadow-[0_-2px_10px_rgba(0,0,0,0.06)] pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-full h-full min-h-[48px] transition-colors ${
                  isActive
                    ? 'text-kisan-green font-bold'
                    : 'text-gray-500 hover:text-gray-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-6 h-6 transition-transform ${
                      isActive ? 'scale-110 text-kisan-green' : ''
                    }`}
                  />
                  <span className="font-devanagari text-[11px] mt-0.5">
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

