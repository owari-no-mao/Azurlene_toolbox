import React, { useState, useMemo } from 'react';
import { Faction, HullType, PositionType, Rarity, ShipBaseData } from '../../types';
import { SHIPS_DATA } from '../../data/shipsData';
import { ShipAvatar } from '../Common/ShipAvatar';
import { Search, X, Filter, Sparkles, Check } from 'lucide-react';

interface ShipPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectShip: (ship: ShipBaseData) => void;
  allowedPosition: PositionType;
  currentShipId?: string;
}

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

const FACTIONS: { label: string; value: Faction | 'ALL' }[] = [
  { label: '全陣営', value: 'ALL' },
  { label: 'ユニオン (Eagle Union)', value: 'Eagle Union' },
  { label: 'ロイヤル (Royal Navy)', value: 'Royal Navy' },
  { label: '重桜 (Sakura Empire)', value: 'Sakura Empire' },
  { label: '鉄血 (Iron Blood)', value: 'Iron Blood' },
  { label: '東煌 (Dragon Empery)', value: 'Dragon Empery' },
  { label: '北方連合 (Northern)', value: 'Northern Parliament' },
  { label: 'アイリス/ヴィシア', value: 'Iris Libre' },
];

const RARITIES: { label: string; value: Rarity | 'ALL' }[] = [
  { label: '全レア', value: 'ALL' },
  { label: 'UR / DR', value: 'UR' },
  { label: 'SSR / PR', value: 'SSR' },
  { label: 'SR', value: 'SR' },
  { label: 'R / N', value: 'R' },
];

export const ShipPickerModal: React.FC<ShipPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectShip,
  allowedPosition,
  currentShipId,
}) => {
  const [search, setSearch] = useState('');
  const [selectedHullCategory, setSelectedHullCategory] = useState<number>(0);
  const [selectedFaction, setSelectedFaction] = useState<Faction | 'ALL'>('ALL');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'rarity' | 'fp' | 'avi' | 'trp' | 'aa' | 'hp'>('rarity');

  const filteredShips = useMemo(() => {
    return SHIPS_DATA.filter((ship) => {
      // Position filter
      if (allowedPosition === 'main' && ship.position !== 'main') return false;
      if (allowedPosition === 'vanguard' && ship.position !== 'vanguard') return false;
      if (allowedPosition === 'sub' && ship.position !== 'sub') return false;

      // Hull type filter
      const activeTypes = HULL_CATEGORIES[selectedHullCategory].types;
      if (activeTypes.length > 0 && !activeTypes.includes(ship.hullType)) return false;

      // Faction filter
      if (selectedFaction !== 'ALL' && ship.faction !== selectedFaction) return false;

      // Rarity filter
      if (selectedRarity !== 'ALL') {
        if (selectedRarity === 'UR' && ship.rarity !== 'UR' && ship.rarity !== 'DR') return false;
        if (selectedRarity === 'SSR' && ship.rarity !== 'SSR' && ship.rarity !== 'PR') return false;
        if (selectedRarity === 'SR' && ship.rarity !== 'SR') return false;
        if (selectedRarity === 'R' && ship.rarity !== 'R' && ship.rarity !== 'N') return false;
      }

      // Search filter
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName =
          ship.name.toLowerCase().includes(query) ||
          ship.japaneseName.toLowerCase().includes(query) ||
          ship.tags.some((t) => t.toLowerCase().includes(query));
        if (!matchesName) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'fp') return b.statsAt125.fp - a.statsAt125.fp;
      if (sortBy === 'avi') return b.statsAt125.avi - a.statsAt125.avi;
      if (sortBy === 'trp') return b.statsAt125.trp - a.statsAt125.trp;
      if (sortBy === 'aa') return b.statsAt125.aa - a.statsAt125.aa;
      if (sortBy === 'hp') return b.statsAt125.hp - a.statsAt125.hp;

      // Default sort by rarity weight
      const rarityWeight: Record<Rarity, number> = {
        UR: 6,
        DR: 6,
        SSR: 5,
        PR: 5,
        SR: 4,
        R: 3,
        N: 2,
      };
      return (rarityWeight[b.rarity] || 0) - (rarityWeight[a.rarity] || 0);
    });
  }, [
    allowedPosition,
    selectedHullCategory,
    selectedFaction,
    selectedRarity,
    search,
    sortBy,
  ]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>艦船を選択</span>
              <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                {allowedPosition === 'main' ? '主力艦隊' : allowedPosition === 'vanguard' ? '前衛艦隊' : '潜水艦隊'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              該当艦船数: {filteredShips.length} 隻
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Search */}
        <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/60">
          {/* Search bar & Sort */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="艦船名・英語名・タグで検索 (例: ニュージャージー, 15章, EXP...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-400">ソート:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-950 text-xs font-bold text-cyan-300 border border-slate-700 rounded-xl px-2.5 py-2 focus:outline-none focus:border-cyan-500"
              >
                <option value="rarity">レアリティ順</option>
                <option value="fp">火力 (FP) 高い順</option>
                <option value="avi">航空 (AVI) 高い順</option>
                <option value="trp">雷装 (TRP) 高い順</option>
                <option value="aa">対空 (AA) 高い順</option>
                <option value="hp">耐久 (HP) 高い順</option>
              </select>
            </div>
          </div>

          {/* Hull Type Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {HULL_CATEGORIES.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedHullCategory(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  selectedHullCategory === idx
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Faction & Rarity Selectors */}
          <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-800/60">
            <select
              value={selectedFaction}
              onChange={(e) => setSelectedFaction(e.target.value as any)}
              className="bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded-lg px-2.5 py-1 focus:outline-none"
            >
              {FACTIONS.map((fac) => (
                <option key={fac.value} value={fac.value}>
                  {fac.label}
                </option>
              ))}
            </select>

            <select
              value={selectedRarity}
              onChange={(e) => setSelectedRarity(e.target.value as any)}
              className="bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded-lg px-2.5 py-1 focus:outline-none"
            >
              {RARITIES.map((rar) => (
                <option key={rar.value} value={rar.value}>
                  {rar.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ship List Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredShips.map((ship) => {
            const isCurrent = ship.id === currentShipId;

            return (
              <div
                key={ship.id}
                onClick={() => {
                  onSelectShip(ship);
                  onClose();
                }}
                className={`group relative p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 hover:border-cyan-500/50'
                }`}
              >
                {/* Ship Avatar */}
                <ShipAvatar
                  src={ship.avatarUrl}
                  alt={ship.japaneseName}
                  hullType={ship.hullType}
                  rarity={ship.rarity}
                  className="w-14 h-14 rounded-lg"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`text-[9px] font-black px-1 rounded ${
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
                    <p className="text-[10px] text-amber-300/90 truncate font-medium">{ship.historicalClass}</p>
                  ) : (
                    <p className="text-[10px] text-slate-400 truncate">{ship.faction}</p>
                  )}

                  {/* Key Stats Pill */}
                  <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-slate-300">
                    <span>HP {ship.statsAt125.hp}</span>
                    {ship.statsAt125.fp > 0 && <span className="text-rose-300">火 {ship.statsAt125.fp}</span>}
                    {ship.statsAt125.avi > 0 && <span className="text-purple-300">航 {ship.statsAt125.avi}</span>}
                    {ship.statsAt125.trp > 0 && <span className="text-cyan-300">雷 {ship.statsAt125.trp}</span>}
                  </div>
                </div>

                {isCurrent && (
                  <div className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
