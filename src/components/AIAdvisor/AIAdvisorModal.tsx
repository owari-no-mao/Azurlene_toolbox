import React, { useState } from 'react';
import { Fleet, StageData, SuggestedFleetResponse, ShipInstance, EquippedItem } from '../../types';
import { calculateFleetStats } from '../../utils/calcUtils';
import { SHIPS_DATA } from '../../data/shipsData';
import { EQUIPMENTS_DATA } from '../../data/equipmentsData';
import { getClientSideSuggestedFleet, getClientSideDiagnosis } from '../../utils/aiFallback';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Bot,
  AlertCircle,
  CheckCircle2,
  Shield,
  Swords,
  Plane,
  Moon,
  Fuel,
  ArrowRight,
  Copy,
  Check,
  Zap,
  RotateCw,
  Compass,
  Crown,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';

interface AIAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFleet: Fleet;
  selectedStage: StageData;
  onApplyFleet?: (newFleet: Fleet) => void;
}

type TabType = 'suggest' | 'diagnose';
type FocusModeType = 'boss' | 'mob' | 'antiAir' | 'nightAsw' | 'lowCost';

export const AIAdvisorModal: React.FC<AIAdvisorModalProps> = ({
  isOpen,
  onClose,
  currentFleet,
  selectedStage,
  onApplyFleet,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('suggest');
  
  // AI Auto Suggestion State
  const [focusMode, setFocusMode] = useState<FocusModeType>('boss');
  const [customRequirement, setCustomRequirement] = useState('');
  const [shipPoolScope, setShipPoolScope] = useState<'all' | 'highTier'>('all');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestResult, setSuggestResult] = useState<SuggestedFleetResponse | null>(null);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [appliedNotice, setAppliedNotice] = useState(false);

  // Diagnosis State
  const [customPrompt, setCustomPrompt] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);

  if (!isOpen) return null;

  const fleetStats = calculateFleetStats(currentFleet, selectedStage);

  // Helper to find ship base data
  const findShip = (shipId: string) => {
    return SHIPS_DATA.find((s) => s.id === shipId) || null;
  };

  // Helper to find optimal gears for ship
  const getGearTemplateForShip = (shipId: string): (EquippedItem | null)[] => {
    const ship = findShip(shipId);
    if (!ship) return [null, null, null, null, null];

    return ship.slots.map((slot) => {
      const allowed = slot.allowedCategories;
      // Pick best matching equipment
      const matched = EQUIPMENTS_DATA.find((eq) => allowed.includes(eq.category) && (eq.rarity === 'UR' || eq.rarity === 'SSR'));
      if (matched) {
        return { equipmentId: matched.id, enhancementLevel: 10 };
      }
      return null;
    });
  };

  // Request AI Auto Fleet Suggestion
  const handleRequestSuggestion = async (overrideFocus?: FocusModeType) => {
    const activeFocus = overrideFocus || focusMode;
    setIsSuggesting(true);
    setSuggestError(null);
    setAppliedNotice(false);

    try {
      // Filter ship pool if highTier only
      let candidateShips = SHIPS_DATA;
      if (shipPoolScope === 'highTier') {
        candidateShips = SHIPS_DATA.filter((s) => s.tier === 'EX' || s.tier === 'SS' || s.tier === 'S');
      }

      const response = await fetch('/api/gemini/suggest-fleet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetStage: selectedStage,
          focusMode: activeFocus,
          availableShips: candidateShips,
          customRequirement: customRequirement.trim() || undefined,
        }),
      }).catch(() => null);

      if (!response || !response.ok) {
        // Fallback directly to client-side engine (e.g. on GitHub Pages static host)
        const fallbackData = getClientSideSuggestedFleet(selectedStage, activeFocus);
        setSuggestResult(fallbackData);
        return;
      }

      const data = await response.json();
      if (!data.success && data.error) {
        const fallbackData = getClientSideSuggestedFleet(selectedStage, activeFocus);
        setSuggestResult(fallbackData);
        return;
      }

      setSuggestResult(data);
    } catch (err: any) {
      console.warn('Suggest fleet fetch fallback activated:', err);
      const fallbackData = getClientSideSuggestedFleet(selectedStage, activeFocus);
      setSuggestResult(fallbackData);
    } finally {
      setIsSuggesting(false);
    }
  };

  // Apply suggested fleet to current fleet
  const handleApplyFleet = () => {
    if (!suggestResult || !onApplyFleet) return;

    // Construct main fleet instances (3 slots: flagship, top, bottom)
    const mainInstances: (ShipInstance | null)[] = [null, null, null];
    suggestResult.mainFleet?.forEach((slotData) => {
      const ship = findShip(slotData.shipId);
      if (!ship) return;
      const instance: ShipInstance = {
        instanceId: `inst-${ship.id}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        shipId: ship.id,
        level: 125,
        affection: 'love',
        isRetrofit: !!ship.hasRetrofit,
        skillLevels: [10, 10, 10],
        equipment: getGearTemplateForShip(ship.id),
      };

      if (slotData.slot === 'flagship') mainInstances[0] = instance;
      else if (slotData.slot === 'mainTop') mainInstances[1] = instance;
      else if (slotData.slot === 'mainBottom') mainInstances[2] = instance;
    });

    // Construct vanguard fleet instances (3 slots: lead, center, rear)
    const vanguardInstances: (ShipInstance | null)[] = [null, null, null];
    suggestResult.vanguardFleet?.forEach((slotData) => {
      const ship = findShip(slotData.shipId);
      if (!ship) return;
      const instance: ShipInstance = {
        instanceId: `inst-${ship.id}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        shipId: ship.id,
        level: 125,
        affection: 'love',
        isRetrofit: !!ship.hasRetrofit,
        skillLevels: [10, 10, 10],
        equipment: getGearTemplateForShip(ship.id),
      };

      if (slotData.slot === 'vanguardLead') vanguardInstances[0] = instance;
      else if (slotData.slot === 'vanguardCenter') vanguardInstances[1] = instance;
      else if (slotData.slot === 'vanguardRear') vanguardInstances[2] = instance;
    });

    const newFleet: Fleet = {
      ...currentFleet,
      name: suggestResult.fleetName || `AI提案: ${selectedStage.displayName}`,
      mainFleet: mainInstances,
      vanguardFleet: vanguardInstances,
    };

    onApplyFleet(newFleet);
    setAppliedNotice(true);
    setTimeout(() => setAppliedNotice(false), 3500);
  };

  // Copy fleet text summary
  const handleCopySummary = () => {
    if (!suggestResult) return;
    const mainText = suggestResult.mainFleet
      ?.map((s) => `・${s.positionLabel}: ${s.shipName} (${s.role})`)
      .join('\n');
    const vanText = suggestResult.vanguardFleet
      ?.map((s) => `・${s.positionLabel}: ${s.shipName} (${s.role})`)
      .join('\n');
    const synergiesText = suggestResult.keySynergies?.map((s) => `・${s}`).join('\n');

    const fullText = `【${suggestResult.fleetName}】
海域: ${selectedStage.displayName} (難易度 Lv.${selectedStage.level})
戦術コンセプト: ${suggestResult.tacticalConcept}

■ 主力艦隊
${mainText}

■ 前衛艦隊
${vanText}

■ シナジー & 戦術解説
${synergiesText}

${suggestResult.generalAdvice}`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Request Existing Fleet Diagnosis
  const handleRequestDiagnosis = async (customQuestion?: string) => {
    setIsDiagnosing(true);
    setDiagnosisError(null);

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fleet: currentFleet,
          targetStage: selectedStage,
          customPrompt: customQuestion || customPrompt || undefined,
        }),
      }).catch(() => null);

      if (!response || !response.ok) {
        const fallbackText = getClientSideDiagnosis(selectedStage, customQuestion || customPrompt);
        setAdvice(fallbackText);
        return;
      }

      const data = await response.json();
      setAdvice(data.advice || data.analysis || getClientSideDiagnosis(selectedStage));
    } catch (err: any) {
      console.warn('Diagnosis fallback activated:', err);
      const fallbackText = getClientSideDiagnosis(selectedStage, customQuestion || customPrompt);
      setAdvice(fallbackText);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const focusModeList: { id: FocusModeType; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'boss',
      label: 'ボス決戦 (高火力)',
      icon: <Swords className="w-3.5 h-3.5" />,
      desc: '中・重装甲ボスを速攻撃破する単体DPS特化',
    },
    {
      id: 'mob',
      label: '道中周回 (生存安定)',
      icon: <Shield className="w-3.5 h-3.5" />,
      desc: '開幕即時回復と高耐久で6連戦を完全オート周回',
    },
    {
      id: 'antiAir',
      label: '対空・制空特化',
      icon: <Plane className="w-3.5 h-3.5" />,
      desc: '13章/15章の敵大航空ラッシュを完全迎撃',
    },
    {
      id: 'nightAsw',
      label: '夜戦・対潜哨戒',
      icon: <Moon className="w-3.5 h-3.5" />,
      desc: '14章の隠蔽度維持＆ヘッジホッグ爆雷で潜水艦粉砕',
    },
    {
      id: 'lowCost',
      label: '低燃費・育成重視',
      icon: <Fuel className="w-3.5 h-3.5" />,
      desc: '必要十分な火力で燃料を節約しEXP効率を高める',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                  AI戦術アドバイザー & 最適艦隊自動提案
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 text-amber-300 border border-amber-500/30">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className="text-slate-500">選択中海域:</span>
                <span className="text-cyan-300 font-bold">{selectedStage.displayName}</span>
                <span className="text-slate-500">•</span>
                <span className="text-amber-400 font-medium">敵Lv.{selectedStage.level}</span>
                {selectedStage.recommendedAsv > 0 && (
                  <>
                    <span className="text-slate-500">•</span>
                    <span className="text-purple-300">推奨制空値: {selectedStage.recommendedAsv}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
            title="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-5 gap-4">
          <button
            onClick={() => setActiveTab('suggest')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'suggest'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>🤖 最適艦隊AI自動提案</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60">
              新機能
            </span>
          </button>

          <button
            onClick={() => setActiveTab('diagnose')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'diagnose'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>💡 現編成の戦術診断 & Q&A</span>
          </button>
        </div>

        {/* Applied Notice Banner */}
        {appliedNotice && (
          <div className="bg-emerald-950/90 border-b border-emerald-700 px-5 py-2 flex items-center justify-between text-xs text-emerald-200 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-bold">提案された最適艦隊を現在の編成スロットに反映しました！</span>
            </div>
            <button
              onClick={onClose}
              className="text-[11px] underline text-emerald-300 hover:text-white"
            >
              編成画面で確認する
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* ===================== TAB 1: AUTO FLEET SUGGESTION ===================== */}
          {activeTab === 'suggest' && (
            <div className="space-y-5">
              {/* Stage Context Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold text-xs border border-cyan-800">
                      第{selectedStage.chapter}章
                    </span>
                    <h4 className="text-sm font-black text-white">{selectedStage.displayName}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                    {selectedStage.notes}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono shrink-0">
                  <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-500">敵Lv: </span>
                    <span className="text-amber-400 font-bold">{selectedStage.level}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-500">制空目安: </span>
                    <span className="text-cyan-400 font-bold">{selectedStage.recommendedAsv}</span>
                  </div>
                  {selectedStage.isNightBattle && (
                    <div className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-sans font-bold">
                      🌙 夜戦
                    </div>
                  )}
                  {selectedStage.requiresAsw && (
                    <div className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-800 font-sans font-bold">
                      ⚓ 対潜必須
                    </div>
                  )}
                </div>
              </div>

              {/* Strategy Focus Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-amber-400" />
                    <span>編成方針・目的の選択</span>
                  </span>
                  <span className="text-[11px] text-slate-500">海域の難易度や目的に合わせて最適化</span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {focusModeList.map((mode) => {
                    const isSelected = focusMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setFocusMode(mode.id)}
                        className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                          isSelected
                            ? 'bg-amber-950/40 border-amber-500/80 shadow-md shadow-amber-500/10'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={isSelected ? 'text-amber-400' : 'text-slate-400'}>
                            {mode.icon}
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {mode.label}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">
                          {mode.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Ship Scope & Custom Prompt Input */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    <span>候補艦船スコープ</span>
                  </label>
                  <select
                    value={shipPoolScope}
                    onChange={(e) => setShipPoolScope(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">全艦船データから最強編成を選定 (EX/SS/S/A)</option>
                    <option value="highTier">Tier EX & SS & S 艦船に厳選</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>追加のこだわり・リクエスト (任意)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="例: 重桜空母シナジー中心で / 計画艦EXP稼ぎ用に軽巡多めで / UR武蔵を旗艦に"
                      value={customRequirement}
                      onChange={(e) => setCustomRequirement(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !isSuggesting) handleRequestSuggestion();
                      }}
                      className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={() => handleRequestSuggestion()}
                      disabled={isSuggesting}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all shrink-0"
                    >
                      {isSuggesting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                          <span>AI編成中...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
                          <span>最適艦隊をAI自動提案</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {suggestError && (
                <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">提案エラー</p>
                    <p>{suggestError}</p>
                  </div>
                </div>
              )}

              {/* Loading Skeleton */}
              {isSuggesting && (
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 animate-pulse">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      Gemini 3.7 Flash が海域「{selectedStage.displayName}」のギミックと艦船データを分析中...
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="h-32 bg-slate-900 rounded-xl" />
                    <div className="h-32 bg-slate-900 rounded-xl" />
                  </div>
                  <div className="h-20 bg-slate-900 rounded-xl" />
                </div>
              )}

              {/* ================= RESULT VIEW ================= */}
              {suggestResult && !isSuggesting && (
                <div className="space-y-4">
                  {/* Result Header Banner */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/30 border border-amber-500/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                            AI おすすめ最適編成
                          </span>
                          <h3 className="text-base font-black text-white">
                            {suggestResult.fleetName}
                          </h3>
                        </div>
                        <p className="text-xs text-amber-200/90 font-medium">
                          {suggestResult.tacticalConcept}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {suggestResult.stageMatchScore && (
                          <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-amber-500/30 flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400">海域適合度</span>
                            <span className="text-sm font-black text-amber-400">
                              {suggestResult.stageMatchScore}%
                            </span>
                          </div>
                        )}

                        <button
                          onClick={handleCopySummary}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-all"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copied ? 'コピー完了' : '共有テキストコピー'}</span>
                        </button>

                        {onApplyFleet && (
                          <button
                            onClick={handleApplyFleet}
                            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>この編成を艦隊に反映</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Key Synergies Badges */}
                    {suggestResult.keySynergies && suggestResult.keySynergies.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-2">
                        {suggestResult.keySynergies.map((synergy, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-300 border border-slate-700/80 flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>{synergy}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Main Fleet & Vanguard Fleet Cards Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Main Fleet Column */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-xs font-black text-cyan-400 flex items-center gap-1.5">
                          <Crown className="w-4 h-4" />
                          <span>主力艦隊 (Main Fleet)</span>
                        </span>
                        <span className="text-[10px] text-slate-500">旗艦1隻 ＋ 僚艦2隻</span>
                      </div>

                      <div className="space-y-2.5">
                        {suggestResult.mainFleet?.map((slot, idx) => {
                          const base = findShip(slot.shipId);
                          const isFlagship = slot.slot === 'flagship';
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border transition-all ${
                                isFlagship
                                  ? 'bg-slate-900/90 border-amber-500/50 shadow-sm'
                                  : 'bg-slate-900/50 border-slate-800/80'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="relative w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                                  {base?.avatarUrl ? (
                                    <img
                                      src={base.avatarUrl}
                                      alt={slot.shipName}
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-xs">
                                      {slot.shipName.charAt(0)}
                                    </div>
                                  )}
                                  {base?.tier && (
                                    <span className="absolute bottom-0 right-0 px-1 text-[8px] font-black bg-amber-500 text-slate-950 rounded-tl">
                                      {base.tier}
                                    </span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="flex items-center gap-1.5 truncate">
                                      <span
                                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                          isFlagship
                                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                            : 'bg-slate-800 text-slate-300'
                                        }`}
                                      >
                                        {slot.positionLabel}
                                      </span>
                                      <span className="text-xs font-bold text-white truncate">
                                        {base?.japaneseName || slot.shipName}
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-cyan-300 font-medium shrink-0">
                                      {slot.role}
                                    </span>
                                  </div>

                                  <p className="text-[11px] text-slate-300 leading-snug">
                                    {slot.reason}
                                  </p>

                                  {slot.recommendedGears && slot.recommendedGears.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {slot.recommendedGears.map((gear, gIdx) => (
                                        <span
                                          key={gIdx}
                                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800"
                                        >
                                          {gear}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vanguard Fleet Column */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                          <Shield className="w-4 h-4" />
                          <span>前衛艦隊 (Vanguard Fleet)</span>
                        </span>
                        <span className="text-[10px] text-slate-500">先頭タンク ＋ 中央 ＋ 最後尾</span>
                      </div>

                      <div className="space-y-2.5">
                        {suggestResult.vanguardFleet?.map((slot, idx) => {
                          const base = findShip(slot.shipId);
                          const isTank = slot.slot === 'vanguardLead';
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border transition-all ${
                                isTank
                                  ? 'bg-slate-900/90 border-cyan-500/50 shadow-sm'
                                  : 'bg-slate-900/50 border-slate-800/80'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="relative w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                                  {base?.avatarUrl ? (
                                    <img
                                      src={base.avatarUrl}
                                      alt={slot.shipName}
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-xs">
                                      {slot.shipName.charAt(0)}
                                    </div>
                                  )}
                                  {base?.tier && (
                                    <span className="absolute bottom-0 right-0 px-1 text-[8px] font-black bg-amber-500 text-slate-950 rounded-tl">
                                      {base.tier}
                                    </span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="flex items-center gap-1.5 truncate">
                                      <span
                                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                          isTank
                                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                                            : 'bg-slate-800 text-slate-300'
                                        }`}
                                      >
                                        {slot.positionLabel}
                                      </span>
                                      <span className="text-xs font-bold text-white truncate">
                                        {base?.japaneseName || slot.shipName}
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-amber-300 font-medium shrink-0">
                                      {slot.role}
                                    </span>
                                  </div>

                                  <p className="text-[11px] text-slate-300 leading-snug">
                                    {slot.reason}
                                  </p>

                                  {slot.recommendedGears && slot.recommendedGears.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {slot.recommendedGears.map((gear, gIdx) => (
                                        <span
                                          key={gIdx}
                                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800"
                                        >
                                          {gear}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* General Strategy & Advice Card */}
                  {suggestResult.generalAdvice && (
                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-black text-amber-400 pb-2 border-b border-slate-800">
                        <Compass className="w-4 h-4" />
                        <span>海域攻略指南 & 実戦立ち回りポイント</span>
                      </div>
                      <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                        {suggestResult.generalAdvice}
                      </div>
                    </div>
                  )}

                  {/* Bottom Actions */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-slate-500" />
                      <span>編成を反映すると、現在の艦隊タブにこの6隻が自動配備されます。</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRequestSuggestion()}
                        disabled={isSuggesting}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 flex items-center gap-1 transition-all"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>再提案</span>
                      </button>

                      {onApplyFleet && (
                        <button
                          onClick={handleApplyFleet}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>この提案編成を現在の艦隊に適用する</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Initial State Prompt */}
              {!suggestResult && !isSuggesting && !suggestError && (
                <div className="p-10 text-center rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/20 to-purple-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Bot className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h4 className="text-sm font-black text-white">
                      海域「{selectedStage.displayName}」向けの最強艦隊をAIが自動設計
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      上の編成方針を選んで「最適艦隊をAI自動提案」ボタンを押すと、
                      Tier SS・S艦船を含む手持ちデータから最適な主力3隻・前衛3隻と装備を提案します。
                    </p>
                  </div>
                  <button
                    onClick={() => handleRequestSuggestion()}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
                  >
                    <Zap className="w-4 h-4 fill-slate-950" />
                    <span>今すぐ最適編成を自動提案させる</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===================== TAB 2: CURRENT FLEET DIAGNOSIS ===================== */}
          {activeTab === 'diagnose' && (
            <div className="space-y-4">
              {/* Quick Context Strip */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div>
                  <span className="text-slate-500">対象艦隊: </span>
                  <span className="text-white font-bold">{currentFleet.name}</span>
                </div>
                <div>
                  <span className="text-slate-500">制空値: </span>
                  <span className="text-cyan-400 font-bold">{fleetStats.airSuperiorityValue}</span>
                  <span className="text-slate-500"> / 目安 {selectedStage.recommendedAsv}</span>
                </div>
                <div>
                  <span className="text-slate-500">1周燃料: </span>
                  <span className="text-yellow-400 font-bold">{fleetStats.oilCostFullClear} 燃</span>
                </div>
              </div>

              {/* Quick Question Presets */}
              <div className="flex flex-wrap gap-2">
                {[
                  '海域適性を総合診断して',
                  '対空・制空権は確保できている？',
                  '14章の夜戦・潜水艦対策は万全？',
                  '燃料消費を抑えた周回改善案は？',
                  '陣営シナジーと装備の最適化案は？',
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCustomPrompt(preset);
                      handleRequestDiagnosis(preset);
                    }}
                    disabled={isDiagnosing}
                    className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all disabled:opacity-50"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {/* Custom Question Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="質問や気になる点（例: 誰を旗艦にすべき？ 装備の優先度は？）"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isDiagnosing) handleRequestDiagnosis();
                  }}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <button
                  onClick={() => handleRequestDiagnosis()}
                  disabled={isDiagnosing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-50 transition-all"
                >
                  {isDiagnosing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>診断開始</span>
                </button>
              </div>

              {/* Error Message */}
              {diagnosisError && (
                <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">診断エラー</p>
                    <p>{diagnosisError}</p>
                  </div>
                </div>
              )}

              {/* Loading Skeleton */}
              {isDiagnosing && (
                <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 animate-pulse">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AI戦術アドバイザーが艦隊構成・装備を分析中...</span>
                  </div>
                  <div className="h-4 bg-slate-800 rounded w-3/4" />
                  <div className="h-4 bg-slate-800 rounded w-full" />
                  <div className="h-4 bg-slate-800 rounded w-5/6" />
                </div>
              )}

              {/* Advice Output */}
              {advice && !isDiagnosing && (
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-black text-cyan-400 pb-2 border-b border-slate-800">
                    <Bot className="w-4 h-4" />
                    <span>戦術分析レポート</span>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans space-y-2">
                    {advice}
                  </div>
                </div>
              )}

              {!advice && !isDiagnosing && !diagnosisError && (
                <div className="p-8 text-center text-slate-500 space-y-2">
                  <Bot className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-xs">
                    「診断開始」ボタンを押すか、上のプリセット質問をクリックしてください。
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
