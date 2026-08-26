import React, { useState, useMemo } from 'react';
import { AffectionLevel, ArmorType, Faction, HullType, Rarity, ShipBaseData, ShipInstance, ShipTier, StatRating } from '../../types';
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
  ArrowLeft,
  Mic,
  Palette,
  Compass,
  CheckCircle2,
  Package,
  Users,
  ChevronRight,
  ShieldAlert,
  BarChart3,
  Info,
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

const ARMOR_TRANSLATIONS: Record<ArmorType, { label: string; badgeClass: string }> = {
  Light: { label: '軽装甲', badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' },
  Medium: { label: '中装甲', badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
  Heavy: { label: '重装甲', badgeClass: 'bg-rose-950/80 text-rose-300 border-rose-500/40' },
};

const TIER_ORDER: Record<ShipTier, number> = {
  EX: 5,
  SS: 4,
  S: 3,
  A: 2,
  B: 1,
};

const TIER_META: Record<
  ShipTier,
  { label: string; badgeClass: string; borderClass: string; bgClass: string; textClass: string }
> = {
  EX: {
    label: 'Tier EX',
    badgeClass: 'bg-amber-500 text-slate-950 font-bold',
    borderClass: 'border-amber-500/50',
    bgClass: 'bg-slate-900',
    textClass: 'text-amber-300',
  },
  SS: {
    label: 'Tier SS',
    badgeClass: 'bg-cyan-500 text-slate-950 font-bold',
    borderClass: 'border-cyan-500/50',
    bgClass: 'bg-slate-900',
    textClass: 'text-cyan-300',
  },
  S: {
    label: 'Tier S',
    badgeClass: 'bg-blue-600 text-white font-bold',
    borderClass: 'border-blue-500/50',
    bgClass: 'bg-slate-900',
    textClass: 'text-blue-300',
  },
  A: {
    label: 'Tier A',
    badgeClass: 'bg-emerald-600 text-white font-bold',
    borderClass: 'border-emerald-500/50',
    bgClass: 'bg-slate-900',
    textClass: 'text-emerald-300',
  },
  B: {
    label: 'Tier B',
    badgeClass: 'bg-slate-700 text-slate-200 font-bold',
    borderClass: 'border-slate-600',
    bgClass: 'bg-slate-900',
    textClass: 'text-slate-300',
  },
};

const STAT_RATING_COLORS: Record<StatRating, { bg: string; text: string; border: string }> = {
  EX: { bg: 'bg-amber-500/20', text: 'text-amber-300 font-black', border: 'border-amber-500/60' },
  SS: { bg: 'bg-cyan-500/20', text: 'text-cyan-300 font-black', border: 'border-cyan-500/60' },
  S: { bg: 'bg-blue-500/20', text: 'text-blue-300 font-bold', border: 'border-blue-500/50' },
  A: { bg: 'bg-emerald-500/20', text: 'text-emerald-300 font-bold', border: 'border-emerald-500/40' },
  B: { bg: 'bg-indigo-500/20', text: 'text-indigo-300 font-medium', border: 'border-indigo-500/30' },
  C: { bg: 'bg-slate-800', text: 'text-slate-300', border: 'border-slate-700' },
  D: { bg: 'bg-slate-900', text: 'text-slate-400', border: 'border-slate-800' },
  E: { bg: 'bg-slate-950', text: 'text-slate-600', border: 'border-slate-850' },
};

interface ShipDatabaseViewProps {
  onBackToFleet?: () => void;
}

type TabType = 'overview' | 'growth' | 'equipment' | 'synergy';

export const ShipDatabaseView: React.FC<ShipDatabaseViewProps> = ({ onBackToFleet }) => {
  const [search, setSearch] = useState('');
  const [selectedHullCategory, setSelectedHullCategory] = useState<number>(0);
  const [selectedTier, setSelectedTier] = useState<ShipTier | 'ALL'>('ALL');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [selectedArmor, setSelectedArmor] = useState<ArmorType | 'ALL'>('ALL');
  const [selectedShip, setSelectedShip] = useState<ShipBaseData | null>(SHIPS_DATA[0]);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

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

      // Armor Type
      if (selectedArmor !== 'ALL') {
        if (ship.armorType !== selectedArmor) return false;
      }

      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          ship.name.toLowerCase().includes(q) ||
          ship.japaneseName.toLowerCase().includes(q) ||
          ship.faction.toLowerCase().includes(q) ||
          (ship.voiceActor && ship.voiceActor.toLowerCase().includes(q)) ||
          (ship.illustrator && ship.illustrator.toLowerCase().includes(q)) ||
          (ship.tierDescription && ship.tierDescription.toLowerCase().includes(q)) ||
          (ship.growthTendency?.growthProfile && ship.growthTendency.growthProfile.toLowerCase().includes(q)) ||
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
  }, [selectedHullCategory, selectedTier, selectedRarity, selectedArmor, search]);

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

  const handleSelectPartner = (partnerName: string) => {
    const found = SHIPS_DATA.find(
      (s) => s.japaneseName === partnerName || s.name.toLowerCase() === partnerName.toLowerCase()
    );
    if (found) {
      setSelectedShip(found);
      if (found.hasRetrofit) setSimRetrofit(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {onBackToFleet && (
            <button
              onClick={onBackToFleet}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-700 hover:border-amber-500/50 text-xs font-bold transition-all shrink-0 group shadow-sm"
              title="艦隊編成画面に戻る"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>編成に戻る</span>
            </button>
          )}
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Crown className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black text-white">艦船図鑑・成長傾向 & おすすめ装備相性</h2>
              <span className="text-[11px] font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Tier順・ステータス適性・装備ビルド完備
              </span>
            </div>
            <p className="text-xs text-slate-400">
              各艦船のステータス成長傾向（EX〜E評価）・最適装備相性（BiS）・艦隊編成シナジー・声優/装甲情報を網羅した最新データベースです。
            </p>
          </div>
        </div>
        <div className="text-xs text-slate-400 font-mono shrink-0 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          該当 <span className="text-amber-400 font-bold">{filteredShips.length}</span> 隻
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        {/* Search & Select Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="艦名・声優・絵師・運用特徴で検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <select
            value={selectedRarity}
            onChange={(e) => setSelectedRarity(e.target.value as any)}
            className="bg-slate-950 text-xs font-bold text-slate-300 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">全レアリティ</option>
            <option value="UR">UR / DR (虹)</option>
            <option value="SSR">SSR / PR (金)</option>
            <option value="SR">SR (紫)</option>
            <option value="R">R (青)</option>
          </select>

          <select
            value={selectedArmor}
            onChange={(e) => setSelectedArmor(e.target.value as any)}
            className="bg-slate-950 text-xs font-bold text-slate-300 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">全装甲タイプ</option>
            <option value="Light">軽装甲 (駆逐・軽巡・軽母)</option>
            <option value="Medium">中装甲 (空母・重巡・超巡)</option>
            <option value="Heavy">重装甲 (戦艦・一部重巡/超巡)</option>
          </select>
        </div>

        {/* Tier Selector Buttons */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>Tier絞り込み:</span>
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
              すべて
            </button>
            {(['EX', 'SS', 'S', 'A', 'B'] as ShipTier[]).map((tierKey) => {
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
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-xl max-h-[820px] overflow-y-auto space-y-2">
          {filteredShips.map((ship) => {
            const isSelected = selectedShip?.id === ship.id;
            const shipTierMeta = TIER_META[ship.tier];
            const armorMeta = ship.armorType ? ARMOR_TRANSLATIONS[ship.armorType] : null;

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
                    {armorMeta && (
                      <span className={`text-[9px] px-1 py-0.2 rounded border ${armorMeta.badgeClass}`}>
                        {armorMeta.label}
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-black text-white truncate">
                    {ship.japaneseName}
                  </h4>
                  {ship.growthTendency?.growthProfile ? (
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      {ship.growthTendency.growthProfile}
                    </p>
                  ) : ship.tierDescription ? (
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      {ship.tierDescription}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Inspector Card */}
        {selectedShip && breakdown && activeTierMeta && (
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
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

              <div className="flex-1 min-w-0">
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
                  {selectedShip.armorType && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${ARMOR_TRANSLATIONS[selectedShip.armorType].badgeClass}`}>
                      {ARMOR_TRANSLATIONS[selectedShip.armorType].label}
                    </span>
                  )}
                  <span className="text-xs text-slate-400 font-medium">
                    {selectedShip.faction}
                  </span>
                </div>
                <h3 className="text-xl font-black text-white">{selectedShip.japaneseName}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-400 font-mono mt-0.5 flex-wrap">
                  <span>{selectedShip.name}</span>
                  {selectedShip.voiceActor && (
                    <span className="flex items-center gap-1 text-slate-300 font-sans">
                      <Mic className="w-3.5 h-3.5 text-rose-400" />
                      CV: <span className="text-white font-bold">{selectedShip.voiceActor}</span>
                    </span>
                  )}
                  {selectedShip.illustrator && (
                    <span className="flex items-center gap-1 text-slate-300 font-sans">
                      <Palette className="w-3.5 h-3.5 text-cyan-400" />
                      絵師: <span className="text-white font-bold">{selectedShip.illustrator}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>概要 & スキル</span>
              </button>
              <button
                onClick={() => setActiveTab('growth')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'growth'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>ステータス成長傾向</span>
              </button>
              <button
                onClick={() => setActiveTab('equipment')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'equipment'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>おすすめ装備相性 (BiS)</span>
              </button>
              <button
                onClick={() => setActiveTab('synergy')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'synergy'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>艦隊シナジー相性</span>
              </button>
            </div>

            {/* TAB 1: OVERVIEW & SKILLS */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Tier Evaluation & Role Banner */}
                {selectedShip.tierDescription && (
                  <div className={`p-4 rounded-xl ${activeTierMeta.bgClass} border ${activeTierMeta.borderClass} space-y-1.5`}>
                    <div className="flex items-center gap-2 text-xs font-black text-white">
                      <Crown className={`w-4 h-4 ${activeTierMeta.textClass}`} />
                      <span>運用評価 & 特徴: 【{activeTierMeta.label}】</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed font-medium">
                      {selectedShip.tierDescription}
                    </p>
                  </div>
                )}

                {/* Skills: Pure Effect View */}
                {selectedSkills.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        スキル一覧（効果詳細）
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

                {/* Breakthrough / Dev Level Milestones */}
                {selectedShip.breakthroughBonuses && selectedShip.breakthroughBonuses.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400" />
                      限界突破 / 強化レベル成長マイルストーン
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {selectedShip.breakthroughBonuses.map((bonus, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                          <span className="text-amber-400 font-bold block mb-1">段階 {idx + 1}</span>
                          <span className="text-slate-300 text-[11px] leading-snug block">{bonus}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Historical Warship Dossier */}
                {selectedShip.historicalClass && (
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-800/40 space-y-3 shadow-inner">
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
              </div>
            )}

            {/* TAB 2: GROWTH TENDENCY & SIMULATOR */}
            {activeTab === 'growth' && (
              <div className="space-y-5">
                {/* Growth Tendency Radar / Ratings */}
                {selectedShip.growthTendency && (
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-cyan-800/40 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-cyan-400" />
                        ステータス成長傾向レーティング (EX〜E)
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        Lv.125・好感度最大・覚醒時適性
                      </span>
                    </div>

                    {/* Ratings Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {Object.entries(selectedShip.growthTendency.ratings).map(([statKey, rating]) => {
                        if (!rating) return null;
                        const ratingVal = rating as StatRating;
                        const ratingStyle = STAT_RATING_COLORS[ratingVal] || STAT_RATING_COLORS['C'];
                        const statLabels: Record<string, string> = {
                          hp: '耐久 (HP)',
                          fp: '火力 (FP)',
                          trp: '雷装 (TRP)',
                          aa: '対空 (AA)',
                          avi: '航空 (AVI)',
                          rld: '装填 (RLD)',
                          eva: '回避 (EVA)',
                          asw: '対潜 (ASW)',
                        };

                        return (
                          <div
                            key={statKey}
                            className={`p-2.5 rounded-xl border flex items-center justify-between ${ratingStyle.bg} ${ratingStyle.border}`}
                          >
                            <span className="text-xs text-slate-300 font-medium">{statLabels[statKey] || statKey}</span>
                            <span className={`text-base font-black font-mono ${ratingStyle.text}`}>
                              {rating}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Growth Profile Description */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span className="text-cyan-400 font-black">【成長特性タイプ】</span>
                        <span>{selectedShip.growthTendency.growthProfile}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-xs">
                        <span className="text-slate-400">最優先育成ステータス:</span>
                        {selectedShip.growthTendency.keyStatPriorities.map((stat, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700/50 text-cyan-300 font-bold text-[11px]">
                            {stat}
                          </span>
                        ))}
                      </div>
                      {selectedShip.growthTendency.awakeningBonus && (
                        <div className="text-xs text-amber-300/90 pt-1 border-t border-slate-800/80 flex items-start gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>覚醒・竜骨ボーナス: {selectedShip.growthTendency.awakeningBonus}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Growth & Status Simulator Bar */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-cyan-400" />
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

            {/* TAB 3: RECOMMENDED EQUIPMENT (BiS) */}
            {activeTab === 'equipment' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <Package className="w-4 h-4 text-amber-400" />
                    最適おすすめ装備相性 (Best-in-Slot / 代替候補)
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    スキル性能・装甲補正に連動した最適解
                  </span>
                </div>

                {selectedShip.recommendedEquipments && selectedShip.recommendedEquipments.length > 0 ? (
                  <div className="space-y-3.5">
                    {selectedShip.recommendedEquipments.map((recSlot, sIdx) => (
                      <div key={sIdx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-white">
                          <span className="font-mono text-amber-400">【枠{recSlot.slotIndex + 1}】</span>
                          <span className="text-amber-200">{recSlot.slotName}</span>
                        </div>

                        {/* Best in Slot items */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>最優先推奨装備 (BiS):</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {recSlot.bestInSlot.map((item, iIdx) => (
                              <div key={iIdx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-700/80 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-black text-white">{item.name}</span>
                                  <span
                                    className={`text-[9px] font-black px-1.5 py-0.2 rounded ${
                                      item.rarity === 'UR'
                                        ? 'bg-amber-500 text-slate-950'
                                        : item.rarity === 'SSR'
                                        ? 'bg-yellow-400 text-slate-950'
                                        : 'bg-purple-600 text-white'
                                    }`}
                                  >
                                    {item.rarity}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-300 leading-snug">{item.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Alternative items */}
                        {recSlot.alternatives && recSlot.alternatives.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                            <div className="text-[11px] font-bold text-slate-400">代替候補装備:</div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {recSlot.alternatives.map((item, aIdx) => (
                                <div key={aIdx} className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs">
                                  <div className="flex items-center justify-between mb-0.5">
                                    <span className="text-xs font-bold text-slate-200">{item.name}</span>
                                    <span className="text-[9px] font-bold px-1.5 rounded bg-slate-800 text-slate-300">
                                      {item.rarity}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-400">{item.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-2">
                    <p>標準的な汎用高レアリティ装備（UR/SSR）の搭載を推奨します。</p>
                    <p className="text-[11px] text-slate-500">主砲・艦載機・魚雷・対空砲・設備各スロットの特性に合わせて高補正装備を選択してください。</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: FLEET SYNERGIES */}
            {activeTab === 'synergy' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    艦隊編成シナジー & 相性の良いパートナー艦
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    タップで該当艦船の詳細を即座に確認
                  </span>
                </div>

                {selectedShip.synergies && selectedShip.synergies.length > 0 ? (
                  <div className="space-y-3">
                    {selectedShip.synergies.map((syn, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                        <h5 className="text-xs font-black text-amber-300 flex items-center gap-2">
                          <Swords className="w-4 h-4 text-amber-400" />
                          <span>{syn.title}</span>
                        </h5>
                        <p className="text-xs text-slate-200 leading-relaxed pl-1 border-l-2 border-amber-500/50">
                          {syn.desc}
                        </p>
                        {syn.recommendedPartners && syn.recommendedPartners.length > 0 && (
                          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-800/80">
                            <span className="text-[11px] text-slate-400 font-bold">推奨相性艦:</span>
                            {syn.recommendedPartners.map((partner, pIdx) => (
                              <button
                                key={pIdx}
                                onClick={() => handleSelectPartner(partner)}
                                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-500/20 text-cyan-300 hover:text-amber-300 border border-slate-700 hover:border-amber-500/50 text-xs font-bold transition-all flex items-center gap-1 group"
                              >
                                <span>{partner}</span>
                                <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-amber-400 transition-transform group-hover:translate-x-0.5" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                    同陣営バッファーや装甲破壊デバフ持ち艦船との組み合わせが有効です。
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
