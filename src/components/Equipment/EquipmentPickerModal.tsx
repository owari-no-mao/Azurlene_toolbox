import React, { useState, useMemo } from 'react';
import { EquipSlotCategory, Equipment, EquippedItem, Rarity } from '../../types';
import { EQUIPMENTS_DATA } from '../../data/equipmentsData';
import { Search, X, Check, Shield, Crosshair, Zap, Wrench } from 'lucide-react';

interface EquipmentPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEquipment: (equippedItem: EquippedItem) => void;
  allowedCategories: EquipSlotCategory[];
  currentEquippedItem?: EquippedItem | null;
  slotName: string;
}

export const EquipmentPickerModal: React.FC<EquipmentPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectEquipment,
  allowedCategories,
  currentEquippedItem,
  slotName,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'ALL'>('ALL');
  const [enhancementLevel, setEnhancementLevel] = useState<number>(
    currentEquippedItem?.enhancementLevel || 13
  );

  const filteredEquipments = useMemo(() => {
    return EQUIPMENTS_DATA.filter((eq) => {
      // Slot category filter
      if (
        allowedCategories.length > 0 &&
        !allowedCategories.includes(eq.category) &&
        !allowedCategories.includes('all_planes' as any)
      ) {
        // Check for auxiliary compatibility
        if (allowedCategories.includes('auxiliary') && eq.category === 'auxiliary') {
          return true;
        }
        return false;
      }

      // Rarity filter
      if (selectedRarity !== 'ALL') {
        if (selectedRarity === 'UR' && eq.rarity !== 'UR' && eq.rarity !== 'DR') return false;
        if (selectedRarity === 'SSR' && eq.rarity !== 'SSR') return false;
        if (selectedRarity === 'SR' && eq.rarity !== 'SR') return false;
        if (selectedRarity === 'R' && eq.rarity !== 'R') return false;
      }

      // Search query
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
  }, [allowedCategories, selectedRarity, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>装備を選択</span>
              <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                {slotName}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              スロット適合装備: {filteredEquipments.length} 件
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls: Search, Rarity, Enhancement Level */}
        <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/60">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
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

            {/* Rarity */}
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

          {/* Enhancement Level Selector */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-300">装備強化値:</span>
              <span className="text-xs font-mono font-black text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800">
                +{enhancementLevel}
              </span>
            </div>

            {/* Quick Level Preset Buttons */}
            <div className="flex items-center gap-1">
              {[0, 6, 10, 11, 12, 13].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setEnhancementLevel(lvl)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-all ${
                    enhancementLevel === lvl
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  +{lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Equipments Grid */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredEquipments.map((eq) => {
            const isEquipped = currentEquippedItem?.equipmentId === eq.id;

            return (
              <div
                key={eq.id}
                onClick={() => {
                  onSelectEquipment({
                    equipmentId: eq.id,
                    enhancementLevel,
                  });
                  onClose();
                }}
                className={`group p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-all ${
                  isEquipped
                    ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 hover:border-cyan-500/50'
                }`}
              >
                {/* Equipment Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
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
                    <h4 className="text-sm font-black text-white group-hover:text-cyan-300 transition-colors">
                      {eq.japaneseName}
                    </h4>
                    <span className="text-xs text-slate-400 font-mono hidden md:inline">
                      ({eq.name})
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1">{eq.description}</p>

                  {/* Armor Modifiers or Optimal Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {eq.armorModifiers && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                        補正: 軽 {Math.round(eq.armorModifiers.light * 100)}% / 中 {Math.round(eq.armorModifiers.medium * 100)}% / 重 {Math.round(eq.armorModifiers.heavy * 100)}%
                      </span>
                    )}
                    {eq.optimalFor?.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats Summary & Select Button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <div className="text-right text-xs font-mono text-slate-300">
                    {eq.stats.fp && <div className="text-rose-300">火力 +{eq.stats.fp}</div>}
                    {eq.stats.avi && <div className="text-purple-300">航空 +{eq.stats.avi}</div>}
                    {eq.stats.trp && <div className="text-cyan-300">雷装 +{eq.stats.trp}</div>}
                    {eq.stats.aa && <div className="text-amber-300">対空 +{eq.stats.aa}</div>}
                    {eq.stats.hp && <div className="text-emerald-300">耐久 +{eq.stats.hp}</div>}
                    {eq.stats.eva && <div className="text-sky-300">回避 +{eq.stats.eva}</div>}
                    {eq.stats.asw && <div className="text-teal-300">対潜 +{eq.stats.asw}</div>}
                    {eq.airPower && <div className="text-indigo-300">航空力 {eq.airPower}</div>}
                  </div>

                  <button className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shrink-0">
                    {isEquipped ? '更新・装備' : '装備する'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
