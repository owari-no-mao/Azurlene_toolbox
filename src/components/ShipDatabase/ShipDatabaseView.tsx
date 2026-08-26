import React, { useState, useMemo } from 'react';
import { AffectionLevel, Faction, HullType, Rarity, ShipBaseData, ShipInstance, ShipTier } from '../../types';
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
  Crown,
  Flame,
  Swords,
} from 'lucide-react';

const HULL_CATEGORIES: { label: string; types: HullType[] }[] = [
  { label: '全艦種', types: [] },
  { label: '戦艦/巡戦/航戦', types: ['BB', 'BC', 'BBV'] },
  { label: '空母/軽母', types: ['CV', 'CVL'] },
  { label: '重巡/超巡', types: ['CA', 'CB'] },
  { label: '軽巡洋艦', types: ['CL'] },
  { label: '駆逐艦', types: ['DD'] },
  { label: '潜水艦', types: ['SS', 'SSV'] },
];

const TIER_ORDER: Record<ShipTier, number> = {
  EX: 4,
  SS: 3,
  S: 2,
  A: 1,
};

const TIER_META: Record<
  ShipTier,
  { label: string; title: string; badgeClass: string; borderClass: string; bgClass: string; textClass: string }
> = {
  EX: {
    label: 'Tier EX',
    title: '環境覇権 / 神Tier',
    badgeClass: 'bg-gradient-to-r from-amber-400 via-rose-500 to-purple-500 text-slate-950 font-black shadow-md shadow-amber-500/20',
    borderClass: 'border-amber-500/50',
    bgClass: 'from-amber-950/30 to-purple-950/20',
    textClass: 'text-amber-300',
  },
  SS: {
    label: 'Tier SS',
    title: '最上位 / 準人権級',
    badgeClass: 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black shadow-md shadow-cyan-500/20',
    borderClass: 'border-cyan-500/50',
    bgClass: 'from-cyan-950/30 to-blue-950/20',
    textClass: 'text-cyan-300',
  },
  S: {
    label: 'Tier S',
    title: '一線級主力 / 高難度適性',
    badgeClass: 'bg-gradient-to-r from-blue-400 to-indigo-500 text-white font-bold',
    borderClass: 'border-blue-500/50',
    bgClass: 'from-blue-950/30 to-slate-900',
    textClass: 'text-blue-300',
  },
  A: {
    label: 'Tier A',
    title: '優秀 / 特定海域・育成特化',
    badgeClass: 'bg-emerald-500 text-slate-950 font-bold',
    borderClass: 'border-emerald-500/50',
    bgClass: 'from-emerald-950/30 to-slate-900',
    textClass: 'text-emerald-300',
  },
};

export const ShipDatabaseView: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedHullCategory, setSelectedHullCategory] = useState<number>(0);
  const [selectedTier, setSelectedTier] = useState<ShipTier | 'ALL'>('ALL');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [selectedShip, setSelectedShip] = useState<ShipBaseData | null>(SHIPS_DATA[0]);

  // Dynamic simulation controls in Database inspector
  const [simLevel, setSimLevel] = useState<number>(125);
  const [simAffection, setSimAffection] = useState<AffectionLevel>('love');
  const [simRetrofit, setSimRetrofit] = useState<boolean>(true);

  // Filter and sort ships: Tier A or higher, ordered by Tier (EX > SS > S > A) descending
  const filteredShips = useMemo(() => {
    return SHIPS_DATA.filter((ship) => {
      // Tier filter (Tier A or higher only)
      if (!ship.tier) return false;
      if (selectedTier !== 'ALL' && ship.tier !== selectedTier) return false;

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
          (ship.tierDescription && ship.tierDescription.toLowerCase().includes(q)) ||
          ship.tags.some((t) => t.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      // Sort by Tier descending (EX > SS > S > A)
      const tierScoreA = TIER_ORDER[a.tier] || 0;
      const tierScoreB = TIER_ORDER[b.tier] || 0;
      if (tierScoreA !== tierScoreB) {
        return tierScoreB - tierScoreA;
      }
      return a.id.localeCompare(b.id);
    });
  }, [selectedHullCategory, selectedTier, selectedRarity, search]);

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

  const activeTierMeta = selectedShip?.tier ? TIER_META[selectedShip.tier] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-black text-white">艦船図鑑・強さTier順データベース</h2>
            <span className="text-[11px] font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Tier A以上限定・降順ソート
            </span>
          </div>
          <p className="text-xs text-slate-400">
            環境最上位（Tier EX / SS / S / A）の艦船を強さ順に掲載。スキル効果一覧・ステータス計算・史実仕様を確認できます。
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono shrink-0 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          該当 <span className="text-amber-400 font-bold">{filteredShips.length}</span> 隻
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        {/* Search & Tier Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="艦船名・史実艦型・評価理由で検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <select
            value={selectedRarity}
            onChange={(e) => setSelectedRarity(e.target.value as any)}
            className="bg-slate-950 text-xs font-bold text-slate-300 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 shrink-0"
          >
            <option value="ALL">全レアリティ</option>
            <option value="UR">UR / DR (虹)</option>
            <option value="SSR">SSR / PR (金)</option>
            <option value="SR">SR (紫)</option>
            <option value="R">R (青)</option>
          </select>
        </div>

        {/* Tier Selector Buttons */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>強さTier絞り込み:</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar flex-wrap">
            <button
              onClick={() => setSelectedTier('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedTier === 'ALL'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              すべて (Tier A以上)
            </button>
            {(['EX', 'SS', 'S', 'A'] as ShipTier[]).map((tierKey) => {
              const meta = TIER_META[tierKey];
              const isSelected = selectedTier === tierKey;
              return (
                <button
                  key={tierKey}
                  onClick={() => setSelectedTier(tierKey)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                    isSelected
                      ? `${meta.badgeClass} border-transparent scale-105`
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <span>{meta.label}</span>
                  <span className="text-[10px] opacity-80 font-normal">({meta.title})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hull Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1 border-t border-slate-800/80">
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
        {/* Ship List Sidebar - Tier Descending Order */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-xl max-h-[750px] overflow-y-auto space-y-2">
          {filteredShips.map((ship) => {
            const isSelected = selectedShip?.id === ship.id;
            const shipTierMeta = TIER_META[ship.tier];
            return (
              <div
                key={ship.id}
                onClick={() => {
                  setSelectedShip(ship);
                  if (ship.hasRetrofit) setSimRetrofit(true);
                }}
                className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-amber-950/30 border-amber-500/70 shadow-lg shadow-amber-950/40'
                    : 'bg-slate-950/70 hover:bg-slate-800/70 border-slate-800/70'
                }`}
              >
                <ShipAvatar
                  src={ship.avatarUrl}
                  alt={ship.japaneseName}
                  hullType={ship.hullType}
                  rarity={ship.rarity}
                  className="w-12 h-12 rounded-lg shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    {/* Tier badge */}
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-black tracking-wide ${shipTierMeta.badgeClass}`}>
                      {ship.tier}
                    </span>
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
                    <span className="text-[10px] text-cyan-300 font-mono font-bold">
                      {ship.hullType}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-white truncate">
                    {ship.japaneseName}
                  </h4>
                  {ship.tierDescription ? (
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      {ship.tierDescription}
                    </p>
                  ) : ship.historicalClass ? (
                    <p className="text-[10px] text-amber-300/80 truncate font-medium mt-0.5">
                      {ship.historicalClass}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Inspector Card */}
        {selectedShip && breakdown && activeTierMeta && (
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
              <div className="rounded-2xl overflow-hidden border-2 border-amber-500/50 bg-slate-950 shadow-lg shrink-0">
                <ShipAvatar
                  src={selectedShip.avatarUrl}
                  alt={selectedShip.japaneseName}
                  hullType={selectedShip.hullType}
                  rarity={selectedShip.rarity}
                  className="w-20 h-20 rounded-2xl"
                />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  {/* Prominent Tier Tag */}
                  <span className={`text-xs px-2.5 py-0.5 rounded font-black tracking-wider ${activeTierMeta.badgeClass}`}>
                    {activeTierMeta.label}
                  </span>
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
                </div>
                <h3 className="text-xl font-black text-white">{selectedShip.japaneseName}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedShip.name}</p>
              </div>
            </div>

            {/* Tier Evaluation & Role Banner */}
            {selectedShip.tierDescription && (
              <div className={`p-4 rounded-xl bg-gradient-to-r ${activeTierMeta.bgClass} border ${activeTierMeta.borderClass} space-y-1.5 shadow-inner`}>
                <div className="flex items-center gap-2 text-xs font-black text-white">
                  <Crown className={`w-4 h-4 ${activeTierMeta.textClass}`} />
                  <span>強さ評価・運用特徴: 【{activeTierMeta.label} - {activeTierMeta.title}】</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {selectedShip.tierDescription}
                </p>
              </div>
            )}

            {/* Skills: Pure Effect View (名前なし・効果だけ明記) */}
            {selectedSkills.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    スキル一覧（発動効果）
                  </h4>
                  <span className="text-[11px] text-slate-400 font-medium">
                    最大Lv.10効果基準
                  </span>
                </div>
                <div className="space-y-2.5">
                  {selectedSkills.map((skill, idx) => {
                    let effectBadge = '支援・強化';
                    let badgeColor = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
                    if (skill.type === 'barrage') {
                      effectBadge = '特殊弾幕・攻撃';
                      badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
                    } else if (skill.type === 'defense') {
                      effectBadge = '耐久・防御・シールド';
                      badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
                    } else if (skill.type === 'offense') {
                      effectBadge = '火力・クリティカル';
                      badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
                    }

                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2 hover:border-slate-700 transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-amber-400 font-mono">
                            【効果 {idx + 1}】
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                            {effectBadge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed pl-1 border-l-2 border-slate-800">
                          {skill.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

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
                      写真: {selectedShip.historicalPhotoCredit}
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
          </div>
        )}
      </div>
    </div>
  );
};
