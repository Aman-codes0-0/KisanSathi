import React from 'react';

interface LoadingShimmerProps {
  type?: 'card' | 'list' | 'weather';
  count?: number;
}

export const LoadingShimmer: React.FC<LoadingShimmerProps> = ({
  type = 'card',
  count = 3,
}) => {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm animate-pulse"
        >
          {type === 'card' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <div className="space-y-1.5">
                    <div className="w-24 h-4 bg-gray-200 rounded" />
                    <div className="w-32 h-3 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="w-16 h-5 bg-gray-200 rounded-full" />
              </div>
              <div className="flex justify-between items-baseline pt-2">
                <div className="w-28 h-6 bg-gray-200 rounded" />
                <div className="w-14 h-4 bg-gray-100 rounded" />
              </div>
            </div>
          )}

          {type === 'list' && (
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="w-32 h-4 bg-gray-200 rounded" />
                <div className="w-20 h-3 bg-gray-100 rounded" />
              </div>
              <div className="w-16 h-6 bg-gray-200 rounded" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

