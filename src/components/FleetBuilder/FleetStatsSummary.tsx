import React from 'react';
import { FleetCalculatedStats, StageData } from '../../types';
import { getAirSuperiorityState } from '../../utils/calcUtils';
import { STAGES_DATA } from '../../data/stagesData';
import {
  ShieldAlert,
  Flame,
  Wind,
  Radar,
  Crosshair,
  Plane,
  Droplet,
  Zap,
  Target,
  Sparkles,
} from 'lucide-react';

interface FleetStatsSummaryProps {
  stats: FleetCalculatedStats;
  selectedStage: StageData;
  onSelectStage: (stage: StageData) => void;
  onOpenAdvisor?: () => void;
}

export const FleetStatsSummary: React.FC<FleetStatsSummaryProps> = ({
  stats,
  selectedStage,
  onSelectStage,
  onOpenAdvisor,
}) => {
  const asvState = getAirSuperiorityState(stats.airSuperiorityValue, selectedStage.recommendedAsv);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-sm space-y-4">
      {/* Top Row: Target Stage Selector & Quick Metrics */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Target className="w-4 h-4 text-cyan-400" />
            <span>想定攻略海域:</span>
          </div>

          <select
            value={selectedStage.id}
            onChange={(e) => {
              const found = STAGES_DATA.find((s) => s.id === e.target.value);
              if (found) onSelectStage(found);
            }}
            className="bg-slate-950 text-xs font-bold text-white border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyan-500"
          >
            {STAGES_DATA.map((stg) => (
              <option key={stg.id} value={stg.id}>
                {stg.displayName} (Lv.{stg.level})
              </option>
            ))}
          </select>

          {selectedStage.isNightBattle && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700">
              🌙 夜戦海域
            </span>
          )}
          {selectedStage.requiresAsw && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-700">
              ⚓ 対潜装備推奨
            </span>
          )}

          {onOpenAdvisor && (
            <button
              onClick={onOpenAdvisor}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition-all ml-1"
            >
              <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
              <span>🤖 この海域の最適編成をAI提案</span>
            </button>
          )}
        </div>

        {/* Stage Oil Cap & Air Threat notice */}
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div>
            <span>道中上限: </span>
            <span className="font-mono font-bold text-yellow-400">
              {selectedStage.oilCapMob < 900 ? `${selectedStage.oilCapMob} 燃` : '上限なし'}
            </span>
          </div>
          <div>
            <span>ボス上限: </span>
            <span className="font-mono font-bold text-yellow-400">
              {selectedStage.oilCapBoss < 900 ? `${selectedStage.oilCapBoss} 燃` : '上限なし'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {/* 1. 制空値 (ASV) */}
        <div className="col-span-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-300">艦隊制空値 (ASV)</span>
            </div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${asvState.color}`}>
              {asvState.japaneseStatus}
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black font-mono text-cyan-300">
              {stats.airSuperiorityValue}
            </span>
            <span className="text-xs font-mono text-slate-400">
              / 目安 {selectedStage.recommendedAsv}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  selectedStage.recommendedAsv > 0
                    ? (stats.airSuperiorityValue / selectedStage.recommendedAsv) * 100
                    : 100
                )}%`,
              }}
            />
          </div>
        </div>

        {/* 2. 燃料消費 (Oil Cost) */}
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
            <Droplet className="w-4 h-4 text-yellow-400" />
            <span>1戦消費燃料</span>
          </div>
          <div className="text-xl font-black font-mono text-yellow-300">
            {stats.oilCostPerBattle} <span className="text-xs font-normal text-slate-400">燃</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">主力{stats.mainOilCost} + 前衛{stats.vanguardOilCost}</p>
        </div>

        {/* 3. 1周クリア総燃料 (Stage Total Oil with Caps) */}
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
            <Flame className="w-4 h-4 text-orange-400" />
            <span>1周クリア総燃料</span>
          </div>
          <div className="text-xl font-black font-mono text-orange-300">
            {stats.oilCostFullClear} <span className="text-xs font-normal text-slate-400">燃</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            道中{selectedStage.mobBattles}戦+ボス (上限適用)
          </p>
        </div>

        {/* 4. 艦隊移動速力 (Fleet Speed) */}
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
            <Wind className="w-4 h-4 text-sky-400" />
            <span>艦隊平均速力</span>
          </div>
          <div className="text-xl font-black font-mono text-sky-300">
            {stats.fleetSpeed || '--'} <span className="text-xs font-normal text-slate-400">kt</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">前衛陣形補正適用</p>
        </div>

        {/* 5. 対潜能力 (ASW) */}
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1">
            <Radar className="w-4 h-4 text-teal-400" />
            <span>対潜探知値</span>
          </div>
          <div className="text-xl font-black font-mono text-teal-300">
            {stats.totalAsw}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">14章潜水艦対処力</p>
        </div>
      </div>

      {/* Secondary Stats Row: HP, FP, TRP, AA, AVI, RLD */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-slate-800/60 text-xs font-mono">
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総耐久:</span>
          <span className="font-bold text-emerald-400">{stats.totalHp.toLocaleString()}</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総火力:</span>
          <span className="font-bold text-rose-400">{stats.totalFp.toLocaleString()}</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総雷装:</span>
          <span className="font-bold text-cyan-400">{stats.totalTrp.toLocaleString()}</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総対空:</span>
          <span className="font-bold text-amber-400">{stats.totalAa.toLocaleString()}</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総航空:</span>
          <span className="font-bold text-purple-400">{stats.totalAvi.toLocaleString()}</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400">総装填:</span>
          <span className="font-bold text-blue-400">{stats.totalRld.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
