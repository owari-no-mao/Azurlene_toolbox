import React, { useState } from 'react';
import { HullType, Rarity } from '../../types';
import { Anchor, Shield, Plane, Zap, Crosshair, HelpCircle } from 'lucide-react';

interface ShipAvatarProps {
  src: string;
  alt: string;
  hullType?: HullType;
  rarity?: Rarity;
  className?: string;
  imgClassName?: string;
  showHullBadge?: boolean;
}

export const ShipAvatar: React.FC<ShipAvatarProps> = ({
  src,
  alt,
  hullType = 'BB',
  rarity,
  className = 'w-14 h-14',
  imgClassName = 'w-full h-full object-cover',
  showHullBadge = false,
}) => {
  const [hasError, setHasError] = useState(false);

  // SVG Silhouette Icon based on Hull Type
  const renderHullSilhouette = () => {
    switch (hullType) {
      case 'CV':
      case 'CVL':
        return (
          <div className="flex flex-col items-center justify-center text-cyan-400 p-1">
            <Plane className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">空母</span>
          </div>
        );
      case 'BB':
      case 'BC':
      case 'BBV':
        return (
          <div className="flex flex-col items-center justify-center text-amber-400 p-1">
            <Crosshair className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">戦艦</span>
          </div>
        );
      case 'CA':
      case 'CB':
        return (
          <div className="flex flex-col items-center justify-center text-orange-400 p-1">
            <Shield className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">重巡</span>
          </div>
        );
      case 'CL':
        return (
          <div className="flex flex-col items-center justify-center text-emerald-400 p-1">
            <Zap className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">軽巡</span>
          </div>
        );
      case 'DD':
        return (
          <div className="flex flex-col items-center justify-center text-sky-400 p-1">
            <Anchor className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">駆逐</span>
          </div>
        );
      case 'SS':
      case 'SSV':
        return (
          <div className="flex flex-col items-center justify-center text-indigo-400 p-1">
            <Anchor className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">潜水</span>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center text-slate-400 p-1">
            <Anchor className="w-6 h-6 mb-0.5" />
            <span className="text-[9px] font-black tracking-tighter">艦艇</span>
          </div>
        );
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-slate-950 border border-slate-700/80 shrink-0 flex items-center justify-center ${className}`}
    >
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setHasError(true)}
          className={`${imgClassName} transition-transform duration-300 hover:scale-105`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-cyan-900/40">
          {renderHullSilhouette()}
        </div>
      )}

      {/* Naval Warship Indicator Overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent py-0.5 px-1 flex items-center justify-between pointer-events-none">
        <span className="text-[8px] font-mono font-bold text-slate-300 drop-shadow">
          {hullType}
        </span>
      </div>

      {showHullBadge && (
        <div className="absolute top-0.5 right-0.5 px-1 py-0.2 rounded bg-slate-950/90 border border-cyan-500/40 text-[8px] font-black text-cyan-300 font-mono">
          史実艦
        </div>
      )}
    </div>
  );
};
