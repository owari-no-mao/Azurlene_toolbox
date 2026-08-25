import React, { useState } from 'react';
import { Fleet, StageData } from '../../types';
import { calculateFleetStats } from '../../utils/calcUtils';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Bot,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';

interface AIAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFleet: Fleet;
  selectedStage: StageData;
}

export const AIAdvisorModal: React.FC<AIAdvisorModalProps> = ({
  isOpen,
  onClose,
  currentFleet,
  selectedStage,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const fleetStats = calculateFleetStats(currentFleet, selectedStage);

  const handleRequestAdvice = async (customQuestion?: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fleet: currentFleet,
          targetStage: selectedStage,
          customPrompt: customQuestion || customPrompt || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`サーバー通信エラー: ${response.statusText}`);
      }

      const data = await response.json();
      setAdvice(data.advice);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'AI診断の取得に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>AI戦術アドバイザー</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                  Gemini Powered
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                海域「{selectedStage.displayName}」に対する編成適性・装備最適化を自動診断
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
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
            ].map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCustomPrompt(preset);
                  handleRequestAdvice(preset);
                }}
                disabled={loading}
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
                if (e.key === 'Enter' && !loading) handleRequestAdvice();
              }}
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              onClick={() => handleRequestAdvice()}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>診断開始</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">診断エラー</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 animate-pulse">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AI戦術アドバイザーが艦隊構成・装備を分析中...</span>
              </div>
              <div className="h-4 bg-slate-800 rounded w-3/4" />
              <div className="h-4 bg-slate-800 rounded w-full" />
              <div className="h-4 bg-slate-800 rounded w-5/6" />
            </div>
          )}

          {/* Advice Output */}
          {advice && !loading && (
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black text-amber-400 pb-2 border-b border-slate-800">
                <Bot className="w-4 h-4" />
                <span>戦術分析レポート</span>
              </div>

              <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans space-y-2">
                {advice}
              </div>
            </div>
          )}

          {!advice && !loading && !error && (
            <div className="p-8 text-center text-slate-500 space-y-2">
              <Bot className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-xs">
                「診断開始」ボタンを押すか、上のプリセット質問をクリックしてください。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
