import React, { useState, useMemo } from 'react';
import { AffectionLevel, ShipBaseData, ShipInstance, StageData } from '../../types';
import { ShipAvatar } from '../Common/ShipAvatar';
import {
  calculateDetailedShipBreakdown,
  calculateShipStats,
  EQUIPMENT_MAP,
  getShipSkills,
  SHIP_MAP,
} from '../../utils/calcUtils';
import {
  COGNITIVE_AWAKENING_COSTS,
  getExpForNextLevel,
  getExpProgress,
  getSkillTrainingRequirement,
  calculateStageRunsNeeded,
} from '../../data/expTables';
import { STAGES_DATA } from '../../data/stagesData';
import {
  X,
  Sparkles,
  Heart,
  Shield,
  Zap,
  Plane,
  Crosshair,
  TrendingUp,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Droplet,
  Layers,
  Sliders,
  ChevronRight,
  Info,
  Flame,
  Activity,
  Compass,
} from 'lucide-react';

interface ShipTrainingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  shipInstance: ShipInstance | null;
  onUpdateShipInstance: (updated: ShipInstance) => void;
  selectedStage?: StageData;
}

const RARITY_GRADIENTS: Record<string, string> = {
  UR: 'from-amber-400 via-rose-500 to-cyan-400 text-white border-amber-300 shadow-amber-500/20',
  DR: 'from-amber-400 via-rose-500 to-cyan-400 text-white border-amber-300 shadow-amber-500/20',
  SSR: 'from-amber-500 to-yellow-300 text-slate-950 border-amber-400 shadow-amber-500/20',
  PR: 'from-amber-500 to-yellow-300 text-slate-950 border-amber-400 shadow-amber-500/20',
  SR: 'from-purple-600 to-pink-500 text-white border-purple-400 shadow-purple-500/20',
  R: 'from-blue-600 to-cyan-500 text-white border-blue-400 shadow-blue-500/20',
  N: 'from-slate-600 to-slate-400 text-white border-slate-500',
};

const SKILL_TYPE_BADGES: Record<string, { label: string; bg: string; text: string; border: string }> = {
  offense: { label: '攻撃', bg: 'bg-rose-950/80', text: 'text-rose-300', border: 'border-rose-700/60' },
  defense: { label: '防御', bg: 'bg-blue-950/80', text: 'text-blue-300', border: 'border-blue-700/60' },
  support: { label: '支援', bg: 'bg-amber-950/80', text: 'text-amber-300', border: 'border-amber-700/60' },
  barrage: { label: '特殊弾幕', bg: 'bg-purple-950/80', text: 'text-purple-300', border: 'border-purple-700/60' },
};

export const ShipTrainingDetailModal: React.FC<ShipTrainingDetailModalProps> = ({
  isOpen,
  onClose,
  shipInstance,
  onUpdateShipInstance,
  selectedStage = STAGES_DATA[0],
}) => {
  if (!isOpen || !shipInstance) return null;

  const baseData = SHIP_MAP.get(shipInstance.shipId);
  if (!baseData) return null;

  const isPR = baseData.rarity === 'PR' || baseData.rarity === 'DR';
  const skillsList = getShipSkills(baseData);

  // Current skill levels array
  const currentSkillLevels = useMemo(() => {
    if (shipInstance.skillLevels && shipInstance.skillLevels.length === skillsList.length) {
      return shipInstance.skillLevels;
    }
    return skillsList.map(() => 10);
  }, [shipInstance.skillLevels, skillsList]);

  // Calculations
  const breakdown = useMemo(() => {
    return calculateDetailedShipBreakdown(shipInstance);
  }, [shipInstance]);

  const expInfo = useMemo(() => {
    return getExpProgress(shipInstance.level, shipInstance.currentExp || 0);
  }, [shipInstance.level, shipInstance.currentExp]);

  // Cognitive awakening costs
  const awakeningCosts = useMemo(() => {
    let m1 = 0;
    let m2 = 0;
    let coins = 0;
    for (const c of COGNITIVE_AWAKENING_COSTS) {
      if (c.targetLevel > shipInstance.level) {
        m1 += c.mentalUnit1;
        m2 += c.mentalUnit2;
        coins += c.coins;
      }
    }
    return { m1, m2, coins };
  }, [shipInstance.level]);

  // Farm runs needed
  const farmEstimates = useMemo(() => {
    const runsTo120 = calculateStageRunsNeeded(expInfo.totalTo120, selectedStage, true, true, true);
    const runsTo125 = calculateStageRunsNeeded(expInfo.totalTo125, selectedStage, true, true, true);
    return { runsTo120, runsTo125 };
  }, [expInfo, selectedStage]);

  // Skill training totals
  const totalSkillBooks = useMemo(() => {
    let totalExp = 0;
    let totalT3 = 0;
    let totalHours = 0;
    currentSkillLevels.forEach((lv) => {
      const req = getSkillTrainingRequirement(lv, 10);
      totalExp += req.expNeeded;
      totalT3 += req.t3BooksSameColor;
      totalHours += req.hoursNeeded;
    });
    return { totalExp, totalT3, totalHours };
  }, [currentSkillLevels]);

  // Handlers
  const handleLevelChange = (newLevel: number) => {
    const clamped = Math.max(1, Math.min(125, newLevel));
    const nextMax = clamped >= 125 ? 0 : getExpForNextLevel(clamped);
    const currentExp = Math.min(shipInstance.currentExp || 0, nextMax);
    onUpdateShipInstance({
      ...shipInstance,
      level: clamped,
      currentExp,
    });
  };

  const handleExpChange = (newExp: number) => {
    const maxInLevel = getExpForNextLevel(shipInstance.level);
    const clamped = Math.max(0, Math.min(maxInLevel, newExp));
    onUpdateShipInstance({
      ...shipInstance,
      currentExp: clamped,
    });
  };

  const handleSkillLevelChange = (skillIndex: number, newLevel: number) => {
    const updatedSkills = [...currentSkillLevels];
    updatedSkills[skillIndex] = Math.max(1, Math.min(10, newLevel));
    onUpdateShipInstance({
      ...shipInstance,
      skillLevels: updatedSkills,
    });
  };

  const handleAllSkillsMax = () => {
    const maxSkills = skillsList.map(() => 10);
    onUpdateShipInstance({
      ...shipInstance,
      skillLevels: maxSkills,
    });
  };

  const handleAffectionChange = (affection: AffectionLevel) => {
    onUpdateShipInstance({
      ...shipInstance,
      affection,
    });
  };

  const handleToggleRetrofit = () => {
    onUpdateShipInstance({
      ...shipInstance,
      isRetrofit: !shipInstance.isRetrofit,
    });
  };

  const handleStrengthenChange = (level: number) => {
    onUpdateShipInstance({
      ...shipInstance,
      strengthenLevel: Math.max(1, Math.min(30, level)),
    });
  };

  const handleFateSimChange = (level: number) => {
    onUpdateShipInstance({
      ...shipInstance,
      fateSimLevel: Math.max(0, Math.min(5, level)),
    });
  };

  // Preset Shortcuts
  const applyPreset = (preset: 'max' | 'target120' | 'breakthrough' | 'base') => {
    if (preset === 'max') {
      onUpdateShipInstance({
        ...shipInstance,
        level: 125,
        currentExp: 0,
        affection: 'oath200',
        isRetrofit: !!baseData.hasRetrofit,
        skillLevels: skillsList.map(() => 10),
        strengthenLevel: isPR ? 30 : undefined,
        fateSimLevel: isPR ? 5 : undefined,
      });
    } else if (preset === 'target120') {
      onUpdateShipInstance({
        ...shipInstance,
        level: 120,
        currentExp: 0,
        affection: 'love',
        isRetrofit: !!baseData.hasRetrofit,
        skillLevels: skillsList.map(() => 10),
        strengthenLevel: isPR ? 30 : undefined,
        fateSimLevel: isPR ? 5 : undefined,
      });
    } else if (preset === 'breakthrough') {
      onUpdateShipInstance({
        ...shipInstance,
        level: 100,
        currentExp: 0,
        affection: 'love',
        isRetrofit: !!baseData.hasRetrofit,
        skillLevels: skillsList.map(() => 8),
        strengthenLevel: isPR ? 20 : undefined,
        fateSimLevel: isPR ? 0 : undefined,
      });
    } else if (preset === 'base') {
      onUpdateShipInstance({
        ...shipInstance,
        level: 1,
        currentExp: 0,
        affection: 'normal',
        isRetrofit: false,
        skillLevels: skillsList.map(() => 1),
        strengthenLevel: isPR ? 1 : undefined,
        fateSimLevel: isPR ? 0 : undefined,
      });
    }
  };

  const final = breakdown?.finalStats;
  const base = breakdown?.baseStatsAtLevel;
  const aff = breakdown?.affectionBonus;
  const ret = breakdown?.retrofitBonus;
  const eq = breakdown?.equipmentBonus;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        id="ship-training-detail-modal"
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header Section */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/50 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative rounded-xl overflow-hidden border-2 border-cyan-500/40 bg-slate-950 shrink-0 shadow-lg">
              <ShipAvatar
                src={baseData.avatarUrl}
                alt={baseData.japaneseName}
                hullType={baseData.hullType}
                rarity={baseData.rarity}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl"
              />
              {shipInstance.isRetrofit && (
                <span className="absolute bottom-0 inset-x-0 bg-gradient-to-r from-amber-600 to-yellow-500 text-[9px] font-black text-slate-950 text-center py-0.2 z-10">
                  改 KAI
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-black bg-gradient-to-r ${
                    RARITY_GRADIENTS[baseData.rarity]
                  }`}
                >
                  {baseData.rarity}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-cyan-300 border border-slate-700">
                  {baseData.hullType}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {baseData.faction}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>{baseData.japaneseName}</span>
                <span className="text-xs text-slate-400 font-mono font-normal">
                  ({baseData.name})
                </span>
              </h3>
              {baseData.historicalClass && (
                <p className="text-xs text-amber-300/90 font-medium mt-0.5">
                  ⚓ {baseData.historicalClass} ({baseData.historicalYear || ''})
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-xs shrink-0 no-scrollbar">
          <span className="text-[11px] text-slate-400 font-bold whitespace-nowrap mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            育成プリセット:
          </span>
          <button
            onClick={() => applyPreset('max')}
            className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold whitespace-nowrap transition-all shadow-sm"
          >
            🌟 即時カンスト (Lv.125・好感度200・全MAX)
          </button>
          <button
            onClick={() => applyPreset('target120')}
            className="px-2.5 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold whitespace-nowrap transition-all"
          >
            ⚔️ 実用完了 (Lv.120・愛・全スキルLv.10)
          </button>
          <button
            onClick={() => applyPreset('breakthrough')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium whitespace-nowrap transition-all"
          >
            🛡️ 突破ライン (Lv.100・スキル8)
          </button>
          <button
            onClick={() => applyPreset('base')}
            className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-400 border border-slate-700 text-[11px] font-medium whitespace-nowrap transition-all"
          >
            🔄 初期 (Lv.1)
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top 2 Columns: Level/EXP & Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1. Level & EXP Progress Panel */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">
                    艦船レベル・経験値進捗
                  </h4>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-300">
                  Lv.{shipInstance.level} / 125
                </span>
              </div>

              {/* Level Slider & Quick Stepper */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">レベル調整:</span>
                  <div className="flex items-center gap-1">
                    {[70, 100, 120, 125].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => handleLevelChange(lvl)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition-all ${
                          shipInstance.level === lvl
                            ? 'bg-cyan-500 text-slate-950 font-black'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        Lv.{lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="125"
                    value={shipInstance.level}
                    onChange={(e) => handleLevelChange(Number(e.target.value))}
                    className="flex-1 accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                  />
                  <input
                    type="number"
                    min="1"
                    max="125"
                    value={shipInstance.level}
                    onChange={(e) => handleLevelChange(Number(e.target.value))}
                    className="w-14 px-2 py-1 bg-slate-900 border border-slate-700 rounded text-center text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* EXP Progress Bar & Next Level EXP */}
              <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    {shipInstance.level >= 125 ? 'カンスト達成' : '次のLvまで:'}
                  </span>
                  <span className="font-mono text-cyan-300 font-bold text-xs">
                    {shipInstance.level >= 125
                      ? 'MAX'
                      : `${expInfo.currentExp.toLocaleString()} / ${expInfo.maxExpInLevel.toLocaleString()} EXP (${expInfo.percent}%)`}
                  </span>
                </div>

                {shipInstance.level < 125 && (
                  <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full transition-all duration-300"
                      style={{ width: `${expInfo.percent}%` }}
                    />
                  </div>
                )}

                {shipInstance.level < 125 && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] text-slate-500">現在EXP加算:</span>
                    <input
                      type="number"
                      min="0"
                      max={expInfo.maxExpInLevel}
                      value={shipInstance.currentExp || 0}
                      onChange={(e) => handleExpChange(Number(e.target.value))}
                      className="flex-1 px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                )}
              </div>

              {/* Target EXP & Farming Estimates */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Lv.120まで残り</span>
                  <span className="text-xs font-bold text-amber-300">
                    {expInfo.totalTo120.toLocaleString()} EXP
                  </span>
                  {expInfo.totalTo120 > 0 && (
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {selectedStage.id} 周回 約{farmEstimates.runsTo120.runsNeeded}回
                    </span>
                  )}
                </div>

                <div className="p-2 rounded bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Lv.125まで残り</span>
                  <span className="text-xs font-bold text-cyan-300">
                    {expInfo.totalTo125.toLocaleString()} EXP
                  </span>
                  {expInfo.totalTo125 > 0 && (
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {selectedStage.id} 周回 約{farmEstimates.runsTo125.runsNeeded}回
                    </span>
                  )}
                </div>
              </div>

              {/* Cognitive Awakening Cost Notice */}
              {shipInstance.level >= 100 && (awakeningCosts.m1 > 0 || awakeningCosts.m2 > 0) && (
                <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-[11px] text-indigo-300 flex items-start gap-2">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">必要認知覚醒素材 (Lv.125まで):</span>
                    <span className="text-[10px] text-slate-300">
                      メンタルユニットI: {awakeningCosts.m1}個 • メンタルユニットII: {awakeningCosts.m2}個 • 資金: {awakeningCosts.coins.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Skills Training & Affection Panel */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">
                    スキル育成 (Lv.1 ~ 10)
                  </h4>
                </div>
                <button
                  onClick={handleAllSkillsMax}
                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-all"
                >
                  全スキル Lv.10 MAX
                </button>
              </div>

              {/* Skills List */}
              <div className="space-y-3">
                {skillsList.map((skill, idx) => {
                  const currentLv = currentSkillLevels[idx] || 10;
                  const badge = SKILL_TYPE_BADGES[skill.type] || SKILL_TYPE_BADGES.support;
                  const req = getSkillTrainingRequirement(currentLv, 10);

                  return (
                    <div
                      key={skill.id}
                      className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.2 text-[9px] font-bold rounded border ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </span>
                          <h5 className="text-xs font-bold text-white truncate">{skill.name}</h5>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-amber-400 font-bold font-mono">
                            Lv.{currentLv}
                          </span>
                          <span className="text-[10px] text-slate-500">/ 10</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {skill.description}
                      </p>

                      {/* Skill Level Slider */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={currentLv}
                          onChange={(e) => handleSkillLevelChange(idx, Number(e.target.value))}
                          className="flex-1 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                        />
                        <div className="flex items-center gap-1">
                          {[1, 5, 8, 10].map((quick) => (
                            <button
                              key={quick}
                              onClick={() => handleSkillLevelChange(idx, quick)}
                              className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
                                currentLv === quick
                                  ? 'bg-amber-400 text-slate-950 font-bold'
                                  : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {quick}
                            </button>
                          ))}
                        </div>
                      </div>

                      {currentLv < 10 && (
                        <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between pt-0.5 border-t border-slate-800/60">
                          <span>Lv.10まで必要:</span>
                          <span className="text-amber-300">
                            同色T3教科書 約{req.t3BooksSameColor}冊 (約{req.hoursNeeded}時間)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Affection & Retrofit & PR Strengthen Controls */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                {/* Affection Selection */}
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1.5 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    好感度ステータス補正:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { key: 'normal', label: '通常 (100%)', bonus: '+0%' },
                      { key: 'love', label: '愛 (+3%)', bonus: '+3%' },
                      { key: 'oath', label: 'ケッコン (+6%)', bonus: '+6%' },
                      { key: 'oath200', label: '好感度200 (+9%)', bonus: '+9%' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        onClick={() => handleAffectionChange(item.key as AffectionLevel)}
                        className={`p-1.5 rounded-lg text-[11px] font-bold text-center border transition-all ${
                          shipInstance.affection === item.key
                            ? 'bg-rose-950/80 text-rose-200 border-rose-500 shadow-sm shadow-rose-500/20'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <div>{item.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Retrofit Toggle if Available */}
                {baseData.hasRetrofit && (
                  <div>
                    <button
                      onClick={handleToggleRetrofit}
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all border flex items-center justify-between ${
                        shipInstance.isRetrofit
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <span>近代化改修 (Retrofit)</span>
                      <span>{shipInstance.isRetrofit ? '★ 改修完了 (ON)' : '☆ 未改修 (OFF)'}</span>
                    </button>
                  </div>
                )}

                {/* PR / DR Strengthen Level & Fate Sim */}
                {isPR && (
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-bold">計画艦 強化レベル:</span>
                      <span className="font-mono text-cyan-300 font-bold">
                        Lv.{shipInstance.strengthenLevel || 30} / 30
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="30"
                      value={shipInstance.strengthenLevel || 30}
                      onChange={(e) => handleStrengthenChange(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                    />

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60">
                      <span className="text-slate-400 font-bold">竜骨編纂 (Fate Sim):</span>
                      <div className="flex items-center gap-1">
                        {[0, 1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleFateSimChange(star)}
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              (shipInstance.fateSimLevel ?? 5) === star
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {star === 0 ? 'OFF' : `★${star}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Comprehensive Detailed Stats Table & Breakdown */}
          {breakdown && final && (
            <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">
                    総合ステータス詳細内訳 (基礎 + 好感度 + 改修 + 装備)
                  </h4>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-slate-400">
                    総合戦闘力指数:{' '}
                    <strong className="text-amber-300 font-bold">{breakdown.combatPower}</strong>
                  </span>
                  <span className="text-slate-400">
                    消費燃料: <strong className="text-yellow-400 font-bold">{breakdown.fuelCost}</strong>
                  </span>
                </div>
              </div>

              {/* 12 Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs font-mono">
                {/* HP */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>耐久 (HP)</span>
                    <span className="text-emerald-400 font-bold text-sm">{final.hp}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.hp} <span className="text-rose-400">+{aff?.hp || 0}</span>
                    {ret?.hp ? <span className="text-amber-400"> +{ret.hp}</span> : null}
                    {eq?.hp ? <span className="text-cyan-400"> +{eq.hp}</span> : null}
                  </div>
                </div>

                {/* FP */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>火力 (FP)</span>
                    <span className="text-rose-400 font-bold text-sm">{final.fp}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.fp} <span className="text-rose-400">+{aff?.fp || 0}</span>
                    {ret?.fp ? <span className="text-amber-400"> +{ret.fp}</span> : null}
                    {eq?.fp ? <span className="text-cyan-400"> +{eq.fp}</span> : null}
                  </div>
                </div>

                {/* TRP */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>雷装 (TRP)</span>
                    <span className="text-cyan-400 font-bold text-sm">{final.trp}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.trp} <span className="text-rose-400">+{aff?.trp || 0}</span>
                    {ret?.trp ? <span className="text-amber-400"> +{ret.trp}</span> : null}
                    {eq?.trp ? <span className="text-cyan-400"> +{eq.trp}</span> : null}
                  </div>
                </div>

                {/* AA */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>対空 (AA)</span>
                    <span className="text-amber-400 font-bold text-sm">{final.aa}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.aa} <span className="text-rose-400">+{aff?.aa || 0}</span>
                    {ret?.aa ? <span className="text-amber-400"> +{ret.aa}</span> : null}
                    {eq?.aa ? <span className="text-cyan-400"> +{eq.aa}</span> : null}
                  </div>
                </div>

                {/* AVI */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>航空 (AVI)</span>
                    <span className="text-purple-400 font-bold text-sm">{final.avi}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.avi} <span className="text-rose-400">+{aff?.avi || 0}</span>
                    {ret?.avi ? <span className="text-amber-400"> +{ret.avi}</span> : null}
                    {eq?.avi ? <span className="text-cyan-400"> +{eq.avi}</span> : null}
                  </div>
                </div>

                {/* RLD */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>装填 (RLD)</span>
                    <span className="text-blue-400 font-bold text-sm">{final.rld}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    装填時間短縮: <span className="text-blue-300 font-bold">×{breakdown.reloadTimeFactor}</span>
                  </div>
                </div>

                {/* EVA */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>回避 (EVA)</span>
                    <span className="text-sky-400 font-bold text-sm">{final.eva}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.eva} <span className="text-rose-400">+{aff?.eva || 0}</span>
                    {eq?.eva ? <span className="text-cyan-400"> +{eq.eva}</span> : null}
                  </div>
                </div>

                {/* ACC */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>命中 (ACC)</span>
                    <span className="text-orange-400 font-bold text-sm">{final.acc}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.acc} <span className="text-rose-400">+{aff?.acc || 0}</span>
                    {eq?.acc ? <span className="text-cyan-400"> +{eq.acc}</span> : null}
                  </div>
                </div>

                {/* LK & SPD */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>幸運 / 速力</span>
                    <span className="text-yellow-300 font-bold">
                      {final.lk} / {final.spd}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    固定パラメータ (非Lv依存)
                  </div>
                </div>

                {/* ASW */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>対潜 (ASW)</span>
                    <span className="text-teal-400 font-bold text-sm">{final.asw}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    基礎:{base?.asw} <span className="text-rose-400">+{aff?.asw || 0}</span>
                    {eq?.asw ? <span className="text-cyan-400"> +{eq.asw}</span> : null}
                  </div>
                </div>

                {/* ASV */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>制空値 (ASV)</span>
                    <span className="text-cyan-300 font-bold text-sm">+{breakdown.airSuperiorityValue}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    機体・搭載数・補正連動
                  </div>
                </div>

                {/* Cost */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                    <span>戦闘燃料消費</span>
                    <span className="text-yellow-400 font-bold text-sm">{final.cost}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Lv.{shipInstance.level} 基準消費
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. Equipment Slot Efficiencies & Current Gear Overview */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              装備スロット実効補正 & 搭載装備
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {baseData.slots.map((slot, idx) => {
                const item = shipInstance.equipment[idx];
                const eqData = item ? EQUIPMENT_MAP.get(item.equipmentId) : null;
                const eff = breakdown?.slotEfficiencies[idx];

                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/90 flex flex-col justify-between text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-cyan-400 font-bold">枠{idx + 1}: {slot.name}</span>
                      <span className="font-mono text-yellow-400 font-bold">
                        {eff?.finalPercent}%
                        {eff?.planeCount ? ` (機数: ${eff.planeCount})` : ''}
                      </span>
                    </div>

                    <div className="p-1.5 rounded bg-slate-950 border border-slate-800/80 flex items-center gap-2 min-w-0">
                      {eqData ? (
                        <>
                          <span
                            className={`px-1 py-0.2 rounded text-[9px] font-black shrink-0 ${
                              eqData.rarity === 'UR' || eqData.rarity === 'DR'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : eqData.rarity === 'SSR'
                                ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'
                                : 'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            +{item?.enhancementLevel}
                          </span>
                          <span className="text-[11px] font-bold text-slate-200 truncate">
                            {eqData.japaneseName}
                          </span>
                        </>
                      ) : (
                        <span className="text-[10px] text-slate-500 italic">未装備</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all"
          >
            完了 (設定を反映)
          </button>
        </div>
      </div>
    </div>
  );
};
