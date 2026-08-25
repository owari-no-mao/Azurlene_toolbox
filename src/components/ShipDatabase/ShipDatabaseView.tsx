import React, { useState, useMemo } from 'react';
import { AffectionLevel, Faction, HullType, Rarity, ShipBaseData, ShipInstance } from '../../types';
import { SHIPS_DATA } from '../../data/shipsData';
import { ShipAvatar } from '../Common/ShipAvatar';
import {
  calculateDetailedShipBreakdown,
  getShipSkills,
} from '../../utils/calcUtils';
import {
  BookOpen,
  Search,
  Crosshair,
  Shield,
  Zap,
  Plane,
  Radar,
  Sparkles,
  Sliders,
  Heart,
  TrendingUp,
  Anchor,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';

const HULL_CATEGORIES: { label: string; types: HullType[] }[] = [
  { label: 'すべて', types: [] },
  { label: '戦艦/巡戦', types: ['BB', 'BC', 'BBV'] },
  { label: '空母/軽母', types: ['CV', 'CVL'] },
  { label: '重巡/超巡', types: ['CA', 'CB'] },
  { label: '軽巡洋艦', types: ['CL'] },
  { label: '駆逐艦', types: ['DD'] },
  { label: '潜水艦', types: ['SS', 'SSV'] },
  { label: '工作/その他', types: ['AR', 'BM', 'IX'] },
];

export const ShipDatabaseView: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedHullCategory, setSelectedHullCategory] = useState<number>(0);
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [selectedShip, setSelectedShip] = useState<ShipBaseData | null>(SHIPS_DATA[0]);

  // Dynamic simulation controls in Database inspector
  const [simLevel, setSimLevel] = useState<number>(125);
  const [simAffection, setSimAffection] = useState<AffectionLevel>('love');
  const [simRetrofit, setSimRetrofit] = useState<boolean>(true);

  const filteredShips = useMemo(() => {
    return SHIPS_DATA.filter((ship) => {
      // Hull type
      const activeTypes = HULL_CATEGORIES[selectedHullCategory].types;
      if (activeTypes.length > 0 && !activeTypes.includes(ship.hullType)) return false;

      // Rarity
      if (selectedRarity !== 'ALL') {
        if (selectedRarity === 'UR' && ship.rarity !== 'UR' && ship.rarity !== 'DR') return false;
        if (selectedRarity === 'SSR' && ship.rarity !== 'SSR' && ship.rarity !== 'PR') return false;
        if (selectedRarity === 'SR' && ship.rarity !== 'SR') return false;
        if (selectedRarity === 'R' && ship.rarity !== 'R') return false;
      }

      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          ship.name.toLowerCase().includes(q) ||
          ship.japaneseName.toLowerCase().includes(q) ||
          ship.faction.toLowerCase().includes(q) ||
          ship.tags.some((t) => t.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [selectedHullCategory, selectedRarity, search]);

  const simInstance = useMemo<ShipInstance | null>(() => {
    if (!selectedShip) return null;
    return {
      instanceId: 'db-sim',
      shipId: selectedShip.id,
      level: simLevel,
      affection: simAffection,
      isRetrofit: simRetrofit && !!selectedShip.hasRetrofit,
      equipment: [null, null, null, null, null],
    };
  }, [selectedShip, simLevel, simAffection, simRetrofit]);

  const breakdown = useMemo(() => {
    return calculateDetailedShipBreakdown(simInstance);
  }, [simInstance]);

  const selectedSkills = useMemo(() => {
    if (!selectedShip) return [];
    return getShipSkills(selectedShip);
  }, [selectedShip]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 p-5 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-black text-white">艦船図鑑・ステータスデータベース</h2>
          </div>
          <p className="text-xs text-slate-400">
            Lv.1~125ステータス計算、好感度補正、スロット補正、スキル詳細を完全確認
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono hidden sm:block">
          全 <span className="text-cyan-400 font-bold">{SHIPS_DATA.length}</span> 隻収録
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="艦船名・英語名・陣営・スキルなどで検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            value={selectedRarity}
            onChange={(e) => setSelectedRarity(e.target.value as any)}
            className="bg-slate-950 text-xs font-bold text-slate-300 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500 shrink-0"
          >
            <option value="ALL">全レアリティ</option>
            <option value="UR">UR / DR (虹)</option>
            <option value="SSR">SSR / PR (金)</option>
            <option value="SR">SR (紫)</option>
            <option value="R">R (青)</option>
          </select>
        </div>

        {/* Hull Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {HULL_CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedHullCategory(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedHullCategory === idx
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: List + Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ship List Sidebar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-xl max-h-[700px] overflow-y-auto space-y-2">
          {filteredShips.map((ship) => {
            const isSelected = selectedShip?.id === ship.id;
            return (
              <div
                key={ship.id}
                onClick={() => {
                  setSelectedShip(ship);
                  if (ship.hasRetrofit) setSimRetrofit(true);
                }}
                className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/60 shadow-md'
                    : 'bg-slate-950/60 hover:bg-slate-800/60 border-slate-800/60'
                }`}
              >
                <ShipAvatar
                  src={ship.avatarUrl}
                  alt={ship.japaneseName}
                  hullType={ship.hullType}
                  rarity={ship.rarity}
                  className="w-12 h-12 rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.2 rounded ${
                        ship.rarity === 'UR' || ship.rarity === 'DR'
                          ? 'bg-amber-500 text-slate-950'
                          : ship.rarity === 'SSR' || ship.rarity === 'PR'
                          ? 'bg-yellow-400 text-slate-950'
                          : 'bg-purple-600 text-white'
                      }`}
                    >
                      {ship.rarity}
                    </span>
                    <h4 className="text-xs font-black text-white truncate">
                      {ship.japaneseName}
                    </h4>
                  </div>
                  {ship.historicalClass ? (
                    <p className="text-[10px] text-amber-300/80 truncate font-medium">
                      {ship.historicalClass}
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-400 truncate">
                      {ship.hullType} • {ship.faction}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Inspector Card */}
        {selectedShip && breakdown && (
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
              <div className="rounded-2xl overflow-hidden border-2 border-cyan-500/50 bg-slate-950 shadow-lg shrink-0">
                <ShipAvatar
                  src={selectedShip.avatarUrl}
                  alt={selectedShip.japaneseName}
                  hullType={selectedShip.hullType}
                  rarity={selectedShip.rarity}
                  className="w-20 h-20 rounded-2xl"
                />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span
                    className={`text-xs font-black px-2 py-0.5 rounded ${
                      selectedShip.rarity === 'UR' || selectedShip.rarity === 'DR'
                        ? 'bg-amber-500 text-slate-950 font-black'
                        : selectedShip.rarity === 'SSR' || selectedShip.rarity === 'PR'
                        ? 'bg-yellow-400 text-slate-950 font-bold'
                        : 'bg-purple-600 text-white'
                    }`}
                  >
                    {selectedShip.rarity}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    {selectedShip.hullType}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {selectedShip.faction}
                  </span>
                  {selectedShip.historicalClass && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/60 font-medium">
                      ⚓ 史実艦艇
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-black text-white">{selectedShip.japaneseName}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedShip.name}</p>
              </div>
            </div>

            {/* Historical Warship Dossier (史実艦艇アーカイブ / 艦歴) */}
            {selectedShip.historicalClass && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/20 via-slate-950/80 to-slate-900 border border-amber-800/40 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <Anchor className="w-4 h-4 text-amber-400" />
                    史実艦艇アーカイブ / 実艦仕様・艦歴
                  </h4>
                  {selectedShip.historicalPhotoCredit && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      写真出典: {selectedShip.historicalPhotoCredit}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">艦級 / 艦型</span>
                    <span className="text-xs font-bold text-amber-200">{selectedShip.historicalClass}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">就役 / 進水時期</span>
                    <span className="text-xs font-bold text-slate-200">{selectedShip.historicalYear || '計画・建造'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">基準 / 満載排水量</span>
                    <span className="text-xs font-bold text-cyan-300">{selectedShip.historicalDisplacement || '-'}</span>
                  </div>
                </div>

                {selectedShip.historicalSummary && (
                  <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800/80">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedShip.historicalSummary}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Growth & Status Simulator Bar */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  ステータス育成シミュレーター:
                </span>
                <span className="font-mono text-cyan-300 font-bold">
                  Lv.{simLevel} (消費: {breakdown.fuelCost} 燃)
                </span>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="125"
                  value={simLevel}
                  onChange={(e) => setSimLevel(Number(e.target.value))}
                  className="flex-1 accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex items-center gap-1">
                  {[1, 70, 100, 120, 125].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setSimLevel(lvl)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        simLevel === lvl
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-800/80 text-xs">
                {/* Affection selector */}
                <div className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-[11px] text-slate-400">好感度:</span>
                  <select
                    value={simAffection}
                    onChange={(e) => setSimAffection(e.target.value as AffectionLevel)}
                    className="bg-slate-900 text-xs font-bold text-rose-300 border border-slate-800 rounded px-2 py-0.5 focus:outline-none"
                  >
                    <option value="normal">通常 (100%)</option>
                    <option value="love">愛 (+3%)</option>
                    <option value="oath">ケッコン (+6%)</option>
                    <option value="oath200">好感度200 (+9%)</option>
                  </select>
                </div>

                {selectedShip.hasRetrofit && (
                  <button
                    onClick={() => setSimRetrofit(!simRetrofit)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold border transition-all ${
                      simRetrofit
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {simRetrofit ? '★ 近代化改修ON' : '☆ 近代化改修OFF'}
                  </button>
                )}
              </div>
            </div>

            {/* Stats Grid at Sim Level */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 mb-3 flex items-center justify-between">
                <span>Lv.{simLevel} 実効ステータス (戦闘力指数: {breakdown.combatPower})</span>
                <span className="text-cyan-400 font-mono">
                  装填短縮率: ×{breakdown.reloadTimeFactor}
                </span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">耐久 (HP)</div>
                  <div className="text-sm font-bold text-emerald-400">{breakdown.finalStats.hp}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">火力 (FP)</div>
                  <div className="text-sm font-bold text-rose-400">{breakdown.finalStats.fp}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">雷装 (TRP)</div>
                  <div className="text-sm font-bold text-cyan-400">{breakdown.finalStats.trp}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">対空 (AA)</div>
                  <div className="text-sm font-bold text-amber-400">{breakdown.finalStats.aa}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">航空 (AVI)</div>
                  <div className="text-sm font-bold text-purple-400">{breakdown.finalStats.avi}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">装填 (RLD)</div>
                  <div className="text-sm font-bold text-blue-400">{breakdown.finalStats.rld}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">回避 (EVA)</div>
                  <div className="text-sm font-bold text-sky-400">{breakdown.finalStats.eva}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">対潜 (ASW)</div>
                  <div className="text-sm font-bold text-teal-400">{breakdown.finalStats.asw}</div>
                </div>
              </div>
            </div>

            {/* Equipment Slot Efficiencies */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 mb-2">
                装備スロット補正・搭載数
              </h4>
              <div className="space-y-2">
                {selectedShip.slots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-cyan-400 font-bold">枠{idx + 1}:</span>
                      <span className="font-bold text-white">{slot.name}</span>
                    </div>
                    <div className="font-mono text-slate-300">
                      補正: <span className="text-yellow-400 font-bold">{Math.round(slot.baseEfficiency * 100)}%</span>
                      {slot.maxCount && <span className="text-slate-500 ml-2">(搭載数: {slot.maxCount})</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            {selectedSkills.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-400 mb-2">所持スキル・詳細効果</h4>
                <div className="space-y-2">
                  {selectedSkills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1"
                    >
                      <div className="text-xs font-black text-cyan-300 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{skill.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">(最大 Lv.10)</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{skill.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
