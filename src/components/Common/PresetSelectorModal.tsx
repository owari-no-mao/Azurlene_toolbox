import React from 'react';
import { Fleet } from '../../types';
import { INITIAL_PRESET_FLEETS } from '../../data/presetFleets';
import { SHIP_MAP } from '../../utils/calcUtils';
import { ShipAvatar } from './ShipAvatar';
import { FolderOpen, X, Check, ArrowRight, Shield } from 'lucide-react';

interface PresetSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (presetFleet: Fleet) => void;
  onResetAllPresets: () => void;
}

export const PresetSelectorModal: React.FC<PresetSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  onResetAllPresets,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-black text-white">おすすめプリセット編成</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Presets */}
        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          {INITIAL_PRESET_FLEETS.map((preset) => {
            const mainShips = preset.mainFleet.filter(Boolean);
            const vanguardShips = preset.vanguardFleet.filter(Boolean);
            const subShips = preset.subFleet.filter(Boolean);

            return (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className="p-4 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>{preset.name}</span>
                  </h4>
                  <button className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all">
                    この編成を読み込む
                  </button>
                </div>

                {/* Ships thumbnails */}
                <div className="flex flex-wrap items-center gap-2">
                  {preset.type === 'surface' ? (
                    <>
                      <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                        <span className="text-[10px] text-cyan-400 font-bold mr-1">主力:</span>
                        {mainShips.map((s, idx) => {
                          const base = s ? SHIP_MAP.get(s.shipId) : null;
                          return base ? (
                            <ShipAvatar
                              key={idx}
                              src={base.avatarUrl}
                              alt={base.japaneseName}
                              hullType={base.hullType}
                              rarity={base.rarity}
                              className="w-7 h-7 rounded"
                            />
                          ) : null;
                        })}
                      </div>

                      <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                        <span className="text-[10px] text-emerald-400 font-bold mr-1">前衛:</span>
                        {vanguardShips.map((s, idx) => {
                          const base = s ? SHIP_MAP.get(s.shipId) : null;
                          return base ? (
                            <ShipAvatar
                              key={idx}
                              src={base.avatarUrl}
                              alt={base.japaneseName}
                              hullType={base.hullType}
                              rarity={base.rarity}
                              className="w-7 h-7 rounded"
                            />
                          ) : null;
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-blue-400 font-bold mr-1">潜水:</span>
                      {subShips.map((s, idx) => {
                        const base = s ? SHIP_MAP.get(s.shipId) : null;
                        return base ? (
                          <ShipAvatar
                            key={idx}
                            src={base.avatarUrl}
                            alt={base.japaneseName}
                            hullType={base.hullType}
                            rarity={base.rarity}
                            className="w-7 h-7 rounded"
                          />
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <span className="text-xs text-slate-500">初期化または全プリセットの復元</span>
          <button
            onClick={() => {
              onResetAllPresets();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700"
          >
            初期プリセット全復元
          </button>
        </div>
      </div>
    </div>
  );
};
