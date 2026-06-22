import React from 'react';

export const SkeletonBox = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-700/30 rounded-2xl ${className}`} />
);

export const SkeletonStats = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="p-6 bg-darkSurface border border-borderDark/40 rounded-2xl flex items-center space-x-4">
        <SkeletonBox className="w-12 h-12 rounded-xl" />
        <div className="space-y-2 flex-grow">
          <SkeletonBox className="h-3 w-2/3" />
          <SkeletonBox className="h-6 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonCardGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-darkSurface border border-borderDark/45 rounded-3xl p-6 flex flex-col justify-between h-48">
        <div className="space-y-3.5">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-3 w-2/3">
              <SkeletonBox className="w-4 h-4 rounded-full flex-shrink-0" />
              <div className="space-y-2 flex-grow">
                <SkeletonBox className="h-4 w-3/4" />
                <SkeletonBox className="h-3 w-1/2" />
              </div>
            </div>
            <SkeletonBox className="h-5 w-16 rounded-md" />
          </div>
          <div className="space-y-2 pt-4">
            <SkeletonBox className="h-2 w-full" />
            <SkeletonBox className="h-2 w-5/6" />
          </div>
        </div>
        <div className="flex justify-end space-x-2 pt-4">
          <SkeletonBox className="h-8 w-8 rounded-lg" />
          <SkeletonBox className="h-8 w-8 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonChartGrid = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    {[1, 2].map((i) => (
      <div key={i} className="p-6 bg-darkSurface border border-borderDark/35 rounded-2xl h-96 flex flex-col justify-between">
        <div className="space-y-2">
          <SkeletonBox className="h-5 w-1/3" />
          <SkeletonBox className="h-3 w-1/4" />
        </div>
        <SkeletonBox className="h-64 w-full flex-grow mt-6" />
      </div>
    ))}
  </div>
);

export const SkeletonList = ({ count = 4 }) => (
  <div className="bg-darkSurface rounded-2xl border border-borderDark/40 divide-y divide-borderDark/40 overflow-hidden">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4 w-2/3">
          <SkeletonBox className="h-10 w-10 rounded-full flex-shrink-0" />
          <div className="space-y-2 flex-grow">
            <SkeletonBox className="h-4 w-1/2" />
            <SkeletonBox className="h-3 w-3/4" />
          </div>
        </div>
        <SkeletonBox className="h-4 w-16" />
      </div>
    ))}
  </div>
);

export const SkeletonTable = () => (
  <div className="space-y-4">
    <div className="flex items-center justify-between p-4 bg-darkSurface border border-borderDark/30 rounded-2xl">
      <SkeletonBox className="h-8 w-1/3" />
      <SkeletonBox className="h-8 w-24" />
    </div>
    <div className="bg-darkSurface border border-borderDark/40 rounded-2xl p-5 space-y-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex justify-between items-center py-2 border-b border-borderDark/20 last:border-0">
          <div className="flex items-center space-x-3 w-1/3">
            <SkeletonBox className="w-3.5 h-3.5 rounded-full" />
            <SkeletonBox className="h-4 w-3/4" />
          </div>
          <SkeletonBox className="h-4 w-1/4" />
          <SkeletonBox className="h-4 w-16" />
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonBox;
