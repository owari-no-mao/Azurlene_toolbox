import React, { useState, useMemo } from 'react';
import { Fleet, ShipInstance, StageData } from '../../types';
import {
  COGNITIVE_AWAKENING_COSTS,
  calculateExpBetweenLevels,
  calculateStageRunsNeeded,
} from '../../data/expTables';
import { STAGES_DATA } from '../../data/stagesData';
import { SHIPS_DATA } from '../../data/shipsData';
import { SHIP_MAP } from '../../utils/calcUtils';
import { ShipAvatar } from '../Common/ShipAvatar';
import {
  Calculator,
  Zap,
  Clock,
  Droplet,
  Award,
  Crown,
  Sparkles,
  Layers,
  ChevronRight,
  TrendingUp,
  Coins,
  ArrowLeft,
} from 'lucide-react';

interface ExpCalculatorViewProps {
  currentFleet: Fleet;
  selectedStage: StageData;
  onSelectStage: (stage: StageData) => void;
  onBackToFleet?: () => void;
}

export const ExpCalculatorView: React.FC<ExpCalculatorViewProps> = ({
  currentFleet,
  selectedStage,
  onSelectStage,
  onBackToFleet,
}) => {
  // Extract all ships present in current fleet
  const fleetShips = useMemo(() => {
    const list: { instance: ShipInstance; positionLabel: string }[] = [];
    currentFleet.mainFleet.forEach((s, idx) => {
      if (s) {
        list.push({
          instance: s,
          positionLabel: idx === 0 ? '👑 主力・旗艦' : `主力 ${idx === 1 ? '上段' : '下段'}`,
        });
      }
    });
    currentFleet.vanguardFleet.forEach((s, idx) => {
      if (s) {
        list.push({
          instance: s,
          positionLabel: idx === 0 ? '🛡️ 前衛・先頭' : `前衛 ${idx === 1 ? '中央' : '殿'}`,
        });
      }
    });
    currentFleet.subFleet.forEach((s, idx) => {
      if (s) {
        list.push({
          instance: s,
          positionLabel: `潜水 ${idx + 1}`,
        });
      }
    });
    return list;
  }, [currentFleet]);

  const [selectedShipId, setSelectedShipId] = useState<string>(
    fleetShips[0]?.instance.shipId || 'musashi'
  );
  const [currentLevel, setCurrentLevel] = useState<number>(
    fleetShips[0]?.instance.level || 100
  );
  const [currentExpInLevel, setCurrentExpInLevel] = useState<number>(0);
  const [targetLevel, setTargetLevel] = useState<number>(120);

  // Multiplier options
  const [isFlagship, setIsFlagship] = useState<boolean>(true);
  const [isMvp, setIsMvp] = useState<boolean>(false);
  const [isMoraleBuff, setIsMoraleBuff] = useState<boolean>(true); // 1.2x (Morale 120-150)
  const [hasExpSkill, setHasExpSkill] = useState<boolean>(false); // 1.15x (Yuubari, Houshou, etc.)
  const [secondsPerRun, setSecondsPerRun] = useState<number>(90); // 1.5 minutes per clear

  const selectedBaseData = SHIP_MAP.get(selectedShipId);

  // Perform detailed calculation
  const calculationResult = useMemo(() => {
    const neededExp = Math.max(
      0,
      calculateExpBetweenLevels(currentLevel, targetLevel) - currentExpInLevel
    );

    // Calculate Awakening costs (100 -> 125)
    let totalMentalUnit1 = 0;
    let totalMentalUnit2 = 0;
    let totalCoins = 0;

    for (const cost of COGNITIVE_AWAKENING_COSTS) {
      if (cost.targetLevel > currentLevel && cost.targetLevel <= targetLevel) {
        totalMentalUnit1 += cost.mentalUnit1;
        totalMentalUnit2 += cost.mentalUnit2;
        totalCoins += cost.coins;
      }
    }

    const stageCalc = calculateStageRunsNeeded(
      neededExp,
      selectedStage,
      isFlagship,
      isMvp,
      isMoraleBuff,
      hasExpSkill
    );

    const totalSeconds = stageCalc.runsNeeded * secondsPerRun;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    return {
      neededExp,
      totalMentalUnit1,
      totalMentalUnit2,
      totalCoins,
      ...stageCalc,
      timeEstimate: { hours, minutes, totalSeconds },
    };
  }, [
    currentLevel,
    targetLevel,
    currentExpInLevel,
    selectedStage,
    isFlagship,
    isMvp,
    isMoraleBuff,
    hasExpSkill,
    secondsPerRun,
  ]);

  return (
    <div className="space-y-6">
      {/* Title & Stage Banner */}
      <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBackToFleet && (
            <button
              onClick={onBackToFleet}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-cyan-600/20 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/50 text-xs font-bold transition-all shrink-0 group shadow-sm"
              title="艦隊編成画面に戻る"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>編成に戻る</span>
            </button>
          )}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calculator className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-black text-white">
                経験値・周回シミュレーター (EXP & Farming Calculator)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              海域の燃料上限、旗艦・MVP・好感度・戦意高揚・スキル補正を完全網羅した高精度計算
            </p>
          </div>
        </div>

        {/* Stage Selector */}
        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
          <span className="text-xs text-slate-400 font-bold">周回海域:</span>
          <select
            value={selectedStage.id}
            onChange={(e) => {
              const found = STAGES_DATA.find((s) => s.id === e.target.value);
              if (found) onSelectStage(found);
            }}
            className="bg-slate-900 text-xs font-bold text-cyan-300 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-500"
          >
            {STAGES_DATA.map((stg) => (
              <option key={stg.id} value={stg.id}>
                {stg.displayName} (燃料上限: 道中{stg.oilCapMob} / ボス{stg.oilCapBoss})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Target Ship & Level Settings */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
          <h3 className="text-sm font-black text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>育成対象艦船の設定</span>
          </h3>

          {/* Current Fleet Quick Select */}
          {fleetShips.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block">
                現在の編成から選ぶ:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {fleetShips.map((fShip, idx) => {
                  const base = SHIP_MAP.get(fShip.instance.shipId);
                  if (!base) return null;
                  const isSelected = selectedShipId === fShip.instance.shipId;

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedShipId(fShip.instance.shipId);
                        setCurrentLevel(fShip.instance.level);
                        setIsFlagship(fShip.positionLabel.includes('旗艦'));
                      }}
                      className={`p-2 rounded-xl border flex items-center gap-2 text-left transition-all ${
                        isSelected
                          ? 'bg-cyan-950 border-cyan-500 text-white shadow-md shadow-cyan-500/20'
                          : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <ShipAvatar
                        src={base.avatarUrl}
                        alt={base.japaneseName}
                        hullType={base.hullType}
                        rarity={base.rarity}
                        className="w-8 h-8 rounded shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold truncate">
                          {base.japaneseName}
                        </div>
                        <div className="text-[9px] text-cyan-400 font-mono">
                          Lv.{fShip.instance.level}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Manual Ship Selector */}
          <div>
            <label className="text-xs font-bold text-slate-300 mb-1.5 block">
              全艦船から選択:
            </label>
            <select
              value={selectedShipId}
              onChange={(e) => setSelectedShipId(e.target.value)}
              className="w-full bg-slate-950 text-xs font-bold text-white border border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-cyan-500"
            >
              {SHIPS_DATA.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.rarity}] {s.japaneseName} ({s.hullType} / {s.faction})
                </option>
              ))}
            </select>
          </div>

          {/* Level Sliders & Inputs */}
          <div className="space-y-4 pt-2 border-t border-slate-800">
            {/* Current Level */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400 font-bold">現在のレベル:</span>
                <span className="text-cyan-400 font-mono font-bold text-sm">
                  Lv. {currentLevel}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="125"
                value={currentLevel}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCurrentLevel(val);
                  if (val > targetLevel) setTargetLevel(Math.min(125, val + 1));
                }}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Target Level */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400 font-bold">目標レベル:</span>
                <div className="flex items-center gap-1.5">
                  {[100, 120, 125].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setTargetLevel(lvl)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                        targetLevel === lvl
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                  <span className="text-emerald-400 font-mono font-bold text-sm ml-1">
                    Lv. {targetLevel}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={currentLevel}
                max="125"
                value={targetLevel}
                onChange={(e) => setTargetLevel(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          {/* Multiplier Toggles */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs font-bold text-slate-300 block mb-2">
              戦闘ボーナス・補正倍率:
            </span>

            {/* Flagship */}
            <label className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-slate-200 font-medium">👑 旗艦ボーナス</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-yellow-400 font-bold">x1.5</span>
                <input
                  type="checkbox"
                  checked={isFlagship}
                  onChange={(e) => setIsFlagship(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
              </div>
            </label>

            {/* MVP */}
            <label className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                <span className="text-xs text-slate-200 font-medium">⭐ MVP獲得</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-purple-400 font-bold">x2.0</span>
                <input
                  type="checkbox"
                  checked={isMvp}
                  onChange={(e) => setIsMvp(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
              </div>
            </label>

            {/* Morale (戦意高揚) */}
            <label className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-slate-200 font-medium">✨ コンディション高揚 (120-150)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-emerald-400 font-bold">x1.2</span>
                <input
                  type="checkbox"
                  checked={isMoraleBuff}
                  onChange={(e) => setIsMoraleBuff(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
              </div>
            </label>

            {/* EXP Skill (夕張・鳳翔等) */}
            <label className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-200 font-medium">🎓 経験値スキル所持 (夕張/鳳翔等)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-cyan-400 font-bold">x1.15</span>
                <input
                  type="checkbox"
                  checked={hasExpSkill}
                  onChange={(e) => setHasExpSkill(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
              </div>
            </label>
          </div>
        </div>

        {/* Middle & Right Columns: Calculation Outputs */}
        <div className="lg:col-span-2 space-y-5">
          {/* Main Key Figures Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Total EXP Needed */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-2">
                <span>必要総経験値</span>
                <span className="text-cyan-400 font-mono">
                  Lv.{currentLevel} → Lv.{targetLevel}
                </span>
              </div>
              <div className="text-3xl font-black font-mono text-white tracking-tight">
                {calculationResult.neededExp.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-400">EXP</span>
              </div>
              <div className="text-xs text-slate-400 mt-2 flex items-center gap-2">
                <span>1戦あたり: </span>
                <span className="text-cyan-300 font-mono font-bold">
                  +{calculationResult.expPerBattle.toLocaleString()} EXP
                </span>
                <span>/ 1周あたり: </span>
                <span className="text-emerald-300 font-mono font-bold">
                  +{calculationResult.expPerRun.toLocaleString()} EXP
                </span>
              </div>
            </div>

            {/* Total Stage Runs Needed */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/40 relative overflow-hidden shadow-lg">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-bold mb-2">
                <span>必要海域周回数</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-200 border border-cyan-700">
                  {selectedStage.displayName}
                </span>
              </div>
              <div className="text-3xl font-black font-mono text-cyan-300 tracking-tight">
                {calculationResult.runsNeeded.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-300">周 (クリア)</span>
              </div>
              <div className="text-xs text-slate-300 mt-2">
                総戦闘回数: <span className="font-mono font-bold text-white">{calculationResult.battlesNeeded.toLocaleString()}</span> 戦
              </div>
            </div>

            {/* Total Oil Cost */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-bold mb-2">
                <Droplet className="w-4 h-4 text-yellow-400" />
                <span>総消費燃料 (海域上限適用時)</span>
              </div>
              <div className="text-2xl font-black font-mono text-yellow-300">
                {calculationResult.oilNeeded.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-400">燃</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                道中上限 {selectedStage.oilCapMob}燃 x {selectedStage.mobBattles}戦 + ボス上限 {selectedStage.oilCapBoss}燃
              </p>
            </div>

            {/* Time Estimate */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span>推定所要時間</span>
                </div>
                <span className="text-[10px] text-slate-500">1周 {secondsPerRun}秒 想定</span>
              </div>
              <div className="text-2xl font-black font-mono text-sky-300">
                {calculationResult.timeEstimate.hours > 0 && (
                  <span>{calculationResult.timeEstimate.hours}時間 </span>
                )}
                <span>{calculationResult.timeEstimate.minutes}分</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                自動周回モード・自律戦闘での周回目安時間
              </p>
            </div>
          </div>

          {/* Cognitive Awakening (メンタルユニット) Breakdown */}
          {(calculationResult.totalMentalUnit1 > 0 || calculationResult.totalMentalUnit2 > 0) && (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
              <h4 className="text-xs font-black text-white flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>認識覚醒 (Lv.100〜125) に必要な素材コスト</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-950/60 border border-purple-800 flex items-center justify-center text-purple-300 font-bold text-xs">
                    I
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">メンタルユニット I</div>
                    <div className="text-base font-black font-mono text-purple-300">
                      {calculationResult.totalMentalUnit1.toLocaleString()} 個
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-950/60 border border-amber-800 flex items-center justify-center text-amber-300 font-bold text-xs">
                    II
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">メンタルユニット II</div>
                    <div className="text-base font-black font-mono text-amber-300">
                      {calculationResult.totalMentalUnit2.toLocaleString()} 個
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-yellow-950/60 border border-yellow-800 flex items-center justify-center text-yellow-300 font-bold text-xs">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">必要資金 (Coins)</div>
                    <div className="text-base font-black font-mono text-yellow-300">
                      {calculationResult.totalCoins.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Efficiency Comparison across Popular Stages */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
            <h4 className="text-xs font-black text-white flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>人気周回海域との効率比較 (12-4 vs 11-1 vs 13-4 vs 15-4)</span>
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold">
                    <th className="py-2 px-3">海域</th>
                    <th className="py-2 px-3">1戦基礎EXP</th>
                    <th className="py-2 px-3">燃料上限(道中/ボス)</th>
                    <th className="py-2 px-3">目標達成必要周回数</th>
                    <th className="py-2 px-3">必要総燃料</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {STAGES_DATA.slice(0, 5).map((stg) => {
                    const stgCalc = calculateStageRunsNeeded(
                      calculationResult.neededExp,
                      stg,
                      isFlagship,
                      isMvp,
                      isMoraleBuff,
                      hasExpSkill
                    );
                    const isCurrent = stg.id === selectedStage.id;

                    return (
                      <tr
                        key={stg.id}
                        className={`hover:bg-slate-800/40 cursor-pointer ${
                          isCurrent ? 'bg-cyan-950/40 text-cyan-300 font-bold' : 'text-slate-300'
                        }`}
                        onClick={() => onSelectStage(stg)}
                      >
                        <td className="py-2 px-3 flex items-center gap-1.5 font-sans">
                          <span>{stg.displayName}</span>
                          {isCurrent && (
                            <span className="text-[9px] px-1 rounded bg-cyan-600 text-white">
                              選択中
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3">{stg.baseExp}</td>
                        <td className="py-2 px-3">
                          {stg.oilCapMob} / {stg.oilCapBoss}
                        </td>
                        <td className="py-2 px-3 text-cyan-300">{stgCalc.runsNeeded} 周</td>
                        <td className="py-2 px-3 text-yellow-300">
                          {stgCalc.oilNeeded.toLocaleString()} 燃
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
