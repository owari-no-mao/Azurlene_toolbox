import React from 'react';
import {
  Anchor,
  Wrench,
  Calculator,
  Compass,
  BookOpen,
  Sparkles,
  Share2,
  FolderOpen,
  RotateCcw,
} from 'lucide-react';

export type ActiveTab = 'fleet' | 'exp' | 'database';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenExportImport: () => void;
  onOpenPresetModal: () => void;
  onResetFleet: () => void;
  onOpenAdvisor: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenExportImport,
  onOpenPresetModal,
  onResetFleet,
  onOpenAdvisor,
}) => {
  const tabs = [
    { id: 'fleet' as ActiveTab, label: '艦隊編成', icon: Anchor, sub: 'Fleet Builder' },
    { id: 'exp' as ActiveTab, label: '経験値・周回計算機', icon: Calculator, sub: 'EXP & Farm' },
    { id: 'database' as ActiveTab, label: '艦船図鑑', icon: BookOpen, sub: 'Ship DB' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center border border-cyan-500/50">
              <Anchor className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black tracking-wider text-base sm:text-lg text-white font-mono">
                  AZUR LANE
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-cyan-950 text-cyan-300 border border-cyan-700/50">
                  FLEET v2.5
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans hidden sm:block">
                編成・経験値・海域攻略マネージャー
              </p>
            </div>
          </div>

          {/* Navigation Tabs (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-sm border border-cyan-500'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* AI Advisor Button */}
            <button
              id="btn-ai-advisor"
              onClick={onOpenAdvisor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 text-xs font-bold whitespace-nowrap transition-all"
              title="AI戦略（海域別最適編成提案・艦隊診断）"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI戦略</span>
            </button>

            {/* Presets Button */}
            <button
              id="btn-presets"
              onClick={onOpenPresetModal}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all"
              title="プリセット編成の読み込み"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span className="hidden md:inline">プリセット</span>
            </button>

            {/* Export / Share Button */}
            <button
              id="btn-export-share"
              onClick={onOpenExportImport}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-medium border border-slate-700 transition-all"
              title="編成データのエクスポート・インポート・共有"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">共有/保存</span>
            </button>

            {/* Reset Fleet */}
            <button
              id="btn-reset-fleet"
              onClick={onResetFleet}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-700/50 transition-all"
              title="編成をクリア"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1 border-t border-slate-800 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
