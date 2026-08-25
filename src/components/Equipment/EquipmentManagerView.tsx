import React, { useState, useMemo } from 'react';
import { EquipSlotCategory, Equipment, Rarity } from '../../types';
import { EQUIPMENTS_DATA } from '../../data/equipmentsData';
import {
  Wrench,
  Search,
  Crosshair,
  Shield,
  Zap,
  Sliders,
  Plane,
  Radar,
} from 'lucide-react';

const CATEGORY_TABS: { label: string; value: EquipSlotCategory | 'ALL' }[] = [
  { label: 'すべて', value: 'ALL' },
  { label: '戦艦主砲', value: 'bb_main_gun' },
  { label: '大口径/重巡主砲', value: 'ca_cb_main_gun' },
  { label: '軽巡主砲', value: 'cl_main_gun' },
  { label: '駆逐主砲', value: 'dd_main_gun' },
  { label: '戦闘機', value: 'fighter' },
  { label: '爆撃機', value: 'dive_bomber' },
  { label: '攻撃機', value: 'torp_bomber' },
  { label: '対空砲', value: 'aa_gun' },
  { label: '水上/潜水魚雷', value: 'torpedo' },
  { label: '設備・対潜', value: 'auxiliary' },
];

export const EquipmentManagerView: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EquipSlotCategory | 'ALL'>('ALL');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [previewEnhanceLevel, setPreviewEnhanceLevel] = useState<number>(13);

  const filteredEquipments = useMemo(() => {
    return EQUIPMENTS_DATA.filter((eq) => {
      // Category filter
      if (selectedCategory !== 'ALL') {
        if (selectedCategory === 'torpedo' && eq.category !== 'torpedo' && eq.category !== 'sub_torpedo') {
          return false;
        }
        if (selectedCategory === 'auxiliary' && eq.category !== 'auxiliary' && eq.category !== 'asw' && eq.category !== 'heavy_aux') {
          return false;
        }
        if (selectedCategory !== 'torpedo' && selectedCategory !== 'auxiliary' && eq.category !== selectedCategory) {
          return false;
        }
      }

      // Rarity filter
      if (selectedRarity !== 'ALL') {
        if (selectedRarity === 'UR' && eq.rarity !== 'UR' && eq.rarity !== 'DR') return false;
        if (selectedRarity === 'SSR' && eq.rarity !== 'SSR') return false;
        if (selectedRarity === 'SR' && eq.rarity !== 'SR') return false;
        if (selectedRarity === 'R' && eq.rarity !== 'R') return false;
      }

      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          eq.name.toLowerCase().includes(q) ||
          eq.japaneseName.toLowerCase().includes(q) ||
          eq.description.toLowerCase().includes(q) ||
          (eq.optimalFor && eq.optimalFor.some((tag) => tag.toLowerCase().includes(q)));
        if (!matches) return false;
      }

      return true;
    });
  }, [selectedCategory, selectedRarity, search]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-black text-white">装備図鑑・性能比較データベース</h2>
          </div>
          <p className="text-xs text-slate-400">
            装甲補正（軽・中・重）、強化値（+13）、航空力・制空値、用途別おすすめ装備を網羅
          </p>
        </div>

        {/* Global Enhancement Preview Slider */}
        <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800 shrink-0">
          <span className="text-xs font-bold text-slate-300">プレビュー強化値:</span>
          <span className="text-xs font-mono font-black text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800">
            +{previewEnhanceLevel}
          </span>
          <div className="flex items-center gap-1">
            {[0, 10, 13].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setPreviewEnhanceLevel(lvl)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                  previewEnhanceLevel === lvl
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                +{lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="装備名・徹甲弾・榴弾・対潜・制空などで検索..."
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
            <option value="SSR">SSR (金)</option>
            <option value="SR">SR (紫)</option>
            <option value="R">R (青)</option>
          </select>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setSelectedCategory(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === tab.value
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Equipments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEquipments.map((eq) => {
          const enhanceMultiplier =
            previewEnhanceLevel > 10
              ? 1.0 + (previewEnhanceLevel - 10) * 0.06
              : 0.7 + previewEnhanceLevel * 0.03;

          return (
            <div
              key={eq.id}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all shadow-lg flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                          eq.rarity === 'UR' || eq.rarity === 'DR'
                            ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black'
                            : eq.rarity === 'SSR'
                            ? 'bg-yellow-400 text-slate-950 font-bold'
                            : 'bg-purple-600 text-white'
                        }`}
                      >
                        {eq.rarity}
                      </span>
                      <h3 className="text-sm font-black text-white">{eq.japaneseName}</h3>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{eq.name}</p>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-slate-800">
                    +{previewEnhanceLevel}
                  </span>
                </div>

                <p className="text-xs text-slate-300 mb-3">{eq.description}</p>

                {/* Armor Modifier Badges */}
                {eq.armorModifiers && (
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80 mb-3 flex items-center justify-around text-xs font-mono">
                    <div>
                      <span className="text-slate-500 mr-1">軽装甲:</span>
                      <span className="font-bold text-rose-300">
                        {Math.round(eq.armorModifiers.light * 100)}%
                      </span>
                    </div>
                    <div className="border-l border-slate-800 pl-3">
                      <span className="text-slate-500 mr-1">中装甲:</span>
                      <span className="font-bold text-yellow-300">
                        {Math.round(eq.armorModifiers.medium * 100)}%
                      </span>
                    </div>
                    <div className="border-l border-slate-800 pl-3">
                      <span className="text-slate-500 mr-1">重装甲:</span>
                      <span className="font-bold text-cyan-300">
                        {Math.round(eq.armorModifiers.heavy * 100)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Stats Footer */}
              <div>
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
                  {eq.stats.fp && (
                    <span className="text-rose-300 font-bold">
                      火力 +{Math.round(eq.stats.fp * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.avi && (
                    <span className="text-purple-300 font-bold">
                      航空 +{Math.round(eq.stats.avi * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.trp && (
                    <span className="text-cyan-300 font-bold">
                      雷装 +{Math.round(eq.stats.trp * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.aa && (
                    <span className="text-amber-300 font-bold">
                      対空 +{Math.round(eq.stats.aa * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.hp && (
                    <span className="text-emerald-300 font-bold">
                      耐久 +{Math.round(eq.stats.hp * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.eva && (
                    <span className="text-sky-300 font-bold">
                      回避 +{Math.round(eq.stats.eva * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.stats.asw && (
                    <span className="text-teal-300 font-bold">
                      対潜 +{Math.round(eq.stats.asw * enhanceMultiplier)}
                    </span>
                  )}
                  {eq.airPower && (
                    <span className="text-indigo-300 font-bold">航空力 {eq.airPower}</span>
                  )}
                </div>

                {/* Optimal tags */}
                {eq.optimalFor && eq.optimalFor.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {eq.optimalFor.map((t, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/40"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
