import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiArrowLeft, HiBell, HiUser } from 'react-icons/hi2';

interface AppBarProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export const AppBar: React.FC<AppBarProps> = ({
  title,
  subtitle,
  showBack = false,
  rightAction,
}) => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-kisan-green-dark text-white shadow-md">
      <div className="flex items-center justify-between px-4 h-16">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors"
              aria-label="Back"
            >
              <HiArrowLeft className="w-6 h-6" />
            </button>
          )}
          <div>
            <h1 className="font-devanagari font-bold text-lg leading-tight tracking-wide">
              {title}
            </h1>
            {subtitle && (
              <p className="font-devanagari text-xs text-kisan-gold font-medium">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {rightAction ? (
            rightAction
          ) : (
            <>
              <button
                onClick={() => navigate('/alerts')}
                className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-transform"
                aria-label="Alerts"
              >
                <HiBell className="w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-transform"
                aria-label="Profile"
              >
                <HiUser className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

