import React from 'react';
import {
  AffectionLevel,
  EquippedItem,
  HullType,
  PositionType,
  Rarity,
  ShipBaseData,
  ShipInstance,
} from '../../types';
import { ShipAvatar } from '../Common/ShipAvatar';
import {
  calculateShipASV,
  calculateShipStats,
  EQUIPMENT_MAP,
  getShipSkills,
  SHIP_MAP,
} from '../../utils/calcUtils';
import { getExpProgress } from '../../data/expTables';
import {
  Plus,
  Trash2,
  Sparkles,
  Heart,
  Shield,
  Zap,
  Plane,
  Crosshair,
  Repeat,
  ChevronDown,
  Sliders,
  Award,
} from 'lucide-react';

interface ShipCardProps {
  position: PositionType;
  slotIndex: number;
  slotLabel: string;
  shipInstance: ShipInstance | null;
  onSelectShip: () => void;
  onRemoveShip: () => void;
  onUpdateLevel: (level: number) => void;
  onUpdateAffection: (affection: AffectionLevel) => void;
  onToggleRetrofit: () => void;
  onOpenEquipmentPicker: (slotIndex: number) => void;
  onRemoveEquipment: (slotIndex: number) => void;
  onOpenTrainingDetails?: () => void;
  onApplyRecommendedGear?: () => void;
}

const RARITY_GRADIENTS: Record<Rarity, string> = {
  UR: 'from-amber-400 via-rose-500 to-cyan-400 text-white border-amber-300 shadow-amber-500/20',
  DR: 'from-amber-400 via-rose-500 to-cyan-400 text-white border-amber-300 shadow-amber-500/20',
  SSR: 'from-amber-500 to-yellow-300 text-slate-950 border-amber-400 shadow-amber-500/20',
  PR: 'from-amber-500 to-yellow-300 text-slate-950 border-amber-400 shadow-amber-500/20',
  SR: 'from-purple-600 to-pink-500 text-white border-purple-400 shadow-purple-500/20',
  R: 'from-blue-600 to-cyan-500 text-white border-blue-400 shadow-blue-500/20',
  N: 'from-slate-600 to-slate-400 text-white border-slate-500',
};

const RARITY_BG_BORDER: Record<Rarity, string> = {
  UR: 'border-amber-400/60 bg-gradient-to-b from-slate-900/90 to-amber-950/20 shadow-lg shadow-amber-500/10',
  DR: 'border-amber-400/60 bg-gradient-to-b from-slate-900/90 to-amber-950/20 shadow-lg shadow-amber-500/10',
  SSR: 'border-yellow-500/40 bg-gradient-to-b from-slate-900/90 to-yellow-950/15',
  PR: 'border-yellow-500/40 bg-gradient-to-b from-slate-900/90 to-yellow-950/15',
  SR: 'border-purple-500/40 bg-gradient-to-b from-slate-900/90 to-purple-950/15',
  R: 'border-blue-500/40 bg-gradient-to-b from-slate-900/90 to-blue-950/15',
  N: 'border-slate-700 bg-slate-900/80',
};

export const ShipCard: React.FC<ShipCardProps> = ({
  slotLabel,
  shipInstance,
  onSelectShip,
  onRemoveShip,
  onUpdateLevel,
  onUpdateAffection,
  onToggleRetrofit,
  onOpenEquipmentPicker,
  onRemoveEquipment,
  onOpenTrainingDetails,
  onApplyRecommendedGear,
}) => {
  if (!shipInstance) {
    return (
      <div
        onClick={onSelectShip}
        className="group relative h-80 rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-400/60 bg-slate-900/40 hover:bg-slate-800/40 flex flex-col items-center justify-center p-4 cursor-pointer transition-all duration-200"
      >
        <div className="w-12 h-12 rounded-full bg-slate-800 group-hover:bg-cyan-900/50 flex items-center justify-center text-slate-400 group-hover:text-cyan-300 mb-3 border border-slate-700 group-hover:border-cyan-500/50 shadow-sm transition-all">
          <Plus className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-slate-400 group-hover:text-cyan-200">
          {slotLabel}
        </span>
        <span className="text-[11px] text-slate-500 mt-1">クリックして艦船を配置</span>
      </div>
    );
  }

  const baseData = SHIP_MAP.get(shipInstance.shipId);
  if (!baseData) return null;

  const stats = calculateShipStats(shipInstance);
  const shipASV = calculateShipASV(shipInstance);
  const expProgress = getExpProgress(shipInstance.level, shipInstance.currentExp || 0);
  const skillsList = getShipSkills(baseData);
  const skillLevels = shipInstance.skillLevels || skillsList.map(() => 10);

  return (
    <div
      className={`relative rounded-xl border p-3 flex flex-col justify-between transition-all ${
        RARITY_BG_BORDER[baseData.rarity]
      }`}
    >
      {/* Top Header: Slot Label, Rarity, Faction, Actions */}
      <div>
        <div className="flex items-center justify-between gap-1 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
              {slotLabel}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-black bg-gradient-to-r ${
                RARITY_GRADIENTS[baseData.rarity]
              }`}
            >
              {baseData.rarity}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800/80 text-cyan-300 border border-cyan-800/50">
              {baseData.hullType}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {onOpenTrainingDetails && (
              <button
                onClick={onOpenTrainingDetails}
                title="育成状況・ステータス詳細"
                className="flex items-center gap-1 px-1.5 py-1 rounded bg-gradient-to-r from-amber-500/20 to-cyan-500/20 hover:from-amber-500/30 hover:to-cyan-500/30 text-amber-300 text-[10px] font-bold border border-amber-500/40 shadow-sm transition-all"
              >
                <Sliders className="w-3 h-3 text-cyan-400" />
                <span className="hidden sm:inline">育成詳細</span>
              </button>
            )}
            <button
              onClick={onSelectShip}
              title="艦船を変更"
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700"
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onRemoveShip}
              title="艦船を外す"
              className="p-1 rounded bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 text-xs border border-slate-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ship Main Info: Warship Avatar, Name, Level Slider, Affection */}
        <div className="flex gap-2.5 items-center mb-2.5">
          <div
            onClick={onOpenTrainingDetails}
            className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-950 shrink-0 shadow-md cursor-pointer group/avatar hover:border-cyan-400 transition-all"
            title="クリックして育成・ステータス詳細を開く（史実艦艇データ）"
          >
            <ShipAvatar
              src={baseData.avatarUrl}
              alt={baseData.japaneseName}
              hullType={baseData.hullType}
              rarity={baseData.rarity}
              className="w-16 h-16 rounded-lg"
            />
            {shipInstance.isRetrofit && (
              <span className="absolute bottom-0 inset-x-0 bg-gradient-to-r from-amber-600 to-yellow-500 text-[9px] font-black text-slate-950 text-center py-0.2 z-10">
                改 KAI
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4
                onClick={onOpenTrainingDetails}
                className="text-sm font-black text-white truncate cursor-pointer hover:text-cyan-300 transition-colors"
                title={`${baseData.japaneseName} (${baseData.name})`}
              >
                {baseData.japaneseName}
              </h4>
            </div>
            {baseData.historicalClass ? (
              <p className="text-[10px] text-amber-300/90 truncate font-medium" title={baseData.historicalClass}>
                {baseData.historicalClass}
              </p>
            ) : (
              <p className="text-[10px] text-slate-400 truncate">{baseData.name}</p>
            )}

            {/* Level Control & Affection */}
            <div className="flex items-center gap-1.5 mt-1">
              <div className="flex items-center gap-1 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
                <span className="text-[10px] text-cyan-400 font-bold">Lv</span>
                <input
                  type="number"
                  min="1"
                  max="125"
                  value={shipInstance.level}
                  onChange={(e) => onUpdateLevel(Number(e.target.value))}
                  className="w-9 bg-transparent text-white text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              {/* Affection Dropdown */}
              <select
                value={shipInstance.affection}
                onChange={(e) => onUpdateAffection(e.target.value as AffectionLevel)}
                className="bg-slate-950/80 text-[10px] font-bold text-rose-300 border border-slate-800 rounded px-1.5 py-0.5 focus:outline-none"
              >
                <option value="normal">通常 (100%)</option>
                <option value="love">愛 (+3%)</option>
                <option value="oath">ケッコン (+6%)</option>
                <option value="oath200">好感度200 (+9%)</option>
              </select>
            </div>
          </div>
        </div>

        {/* EXP Progress Bar & Skill Level Badges */}
        <div className="mb-2 p-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-1.5">
          {/* EXP Bar */}
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">EXP進捗:</span>
            <span className="text-cyan-300 font-bold">
              {shipInstance.level >= 125 ? 'MAX' : `${expProgress.percent}% (次まで ${expProgress.remainingToNext.toLocaleString()})`}
            </span>
          </div>
          {shipInstance.level < 125 && (
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${expProgress.percent}%` }}
              />
            </div>
          )}

          {/* Skill Levels Badges */}
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <span className="text-[9px] text-slate-500 font-bold mr-0.5">Skill:</span>
            {skillsList.map((sk, idx) => {
              const lv = skillLevels[idx] || 10;
              const isMax = lv >= 10;
              return (
                <button
                  key={sk.id}
                  onClick={onOpenTrainingDetails}
                  title={`${sk.name} (Lv.${lv}/10) - クリックで育成詳細`}
                  className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold transition-all border ${
                    isMax
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-amber-400'
                  }`}
                >
                  S{idx + 1}:{lv}
                </button>
              );
            })}
          </div>
        </div>

        {/* Retrofit Toggle if Available */}
        {baseData.hasRetrofit && (
          <div className="mb-2">
            <button
              onClick={onToggleRetrofit}
              className={`w-full py-0.5 px-2 rounded text-[10px] font-bold transition-all border ${
                shipInstance.isRetrofit
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700'
              }`}
            >
              {shipInstance.isRetrofit ? '★ 近代化改修済み (ON)' : '☆ 近代化改修 (OFF)'}
            </button>
          </div>
        )}

        {/* 5 Equipment Slots */}
        <div className="space-y-1.5 mb-2">
          {baseData.slots.map((slotConfig, idx) => {
            const equipped = shipInstance.equipment[idx];
            const eqData = equipped ? EQUIPMENT_MAP.get(equipped.equipmentId) : null;

            return (
              <div
                key={idx}
                onClick={() => onOpenEquipmentPicker(idx)}
                className={`group/slot relative flex items-center justify-between p-1.5 rounded-lg border text-xs cursor-pointer transition-all ${
                  eqData
                    ? 'bg-slate-950/90 hover:bg-slate-900 border-slate-700/80 hover:border-cyan-500/50'
                    : 'bg-slate-950/40 hover:bg-slate-900/60 border-dashed border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <span className="w-3.5 text-[9px] font-mono text-slate-500">{idx + 1}</span>
                  {eqData ? (
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-[9px] font-black px-1 rounded ${
                            eqData.rarity === 'UR' || eqData.rarity === 'DR'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : eqData.rarity === 'SSR'
                              ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'
                              : 'bg-purple-500/20 text-purple-300'
                          }`}
                        >
                          +{equipped?.enhancementLevel}
                        </span>
                        <span className="text-[11px] font-bold text-slate-200 truncate">
                          {eqData.japaneseName}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-400 block truncate">
                        {slotConfig.name} ({Math.round(slotConfig.baseEfficiency * 100)}%)
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-500 truncate">
                      {slotConfig.name} (空き枠)
                    </span>
                  )}
                </div>

                {equipped && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveEquipment(idx);
                    }}
                    className="opacity-0 group-hover/slot:opacity-100 p-1 text-slate-400 hover:text-rose-300 transition-opacity"
                    title="装備を外す"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Ship Stats Footer */}
      {stats && (
        <div className="pt-2 border-t border-slate-800/80 text-[10px] grid grid-cols-4 gap-1 text-slate-300 font-mono">
          <div title="耐久 (HP)">
            <span className="text-slate-500 mr-0.5">HP</span>
            <span className="text-emerald-300 font-bold">{stats.hp}</span>
          </div>
          <div title="火力 (FP)">
            <span className="text-slate-500 mr-0.5">火</span>
            <span className="text-rose-300 font-bold">{stats.fp}</span>
          </div>
          <div title="雷装 (TRP)">
            <span className="text-slate-500 mr-0.5">雷</span>
            <span className="text-cyan-300 font-bold">{stats.trp}</span>
          </div>
          <div title="対空 (AA)">
            <span className="text-slate-500 mr-0.5">空</span>
            <span className="text-amber-300 font-bold">{stats.aa}</span>
          </div>
          {stats.avi > 0 ? (
            <div title="航空 (AVI)">
              <span className="text-slate-500 mr-0.5">航</span>
              <span className="text-purple-300 font-bold">{stats.avi}</span>
            </div>
          ) : (
            <div title="装填 (RLD)">
              <span className="text-slate-500 mr-0.5">装</span>
              <span className="text-blue-300 font-bold">{stats.rld}</span>
            </div>
          )}
          {shipASV > 0 && (
            <div title="制空値 (ASV)">
              <span className="text-slate-500 mr-0.5">制空</span>
              <span className="text-cyan-300 font-bold">+{shipASV}</span>
            </div>
          )}
          <div title="回避 (EVA)">
            <span className="text-slate-500 mr-0.5">避</span>
            <span className="text-sky-300 font-bold">{stats.eva}</span>
          </div>
          <div title="燃料消費 (COST)">
            <span className="text-slate-500 mr-0.5">燃</span>
            <span className="text-yellow-300 font-bold">{stats.cost}</span>
          </div>
        </div>
      )}
    </div>
  );
};
