import React, { useState } from 'react';
import {
  AffectionLevel,
  EquippedItem,
  Fleet,
  PositionType,
  ShipBaseData,
  ShipInstance,
  StageData,
} from '../../types';
import { calculateFleetStats, getShipSkills, SHIP_MAP } from '../../utils/calcUtils';
import { FleetStatsSummary } from './FleetStatsSummary';
import { ShipCard } from './ShipCard';
import { ShipPickerModal } from './ShipPickerModal';
import { EquipmentPickerModal } from '../Equipment/EquipmentPickerModal';
import { ShipTrainingDetailModal } from './ShipTrainingDetailModal';
import {
  Sparkles,
  Shield,
  Layers,
  Zap,
  Sliders,
  Copy,
  Trash2,
  Share2,
} from 'lucide-react';

interface FleetViewProps {
  fleets: Fleet[];
  activeFleetIndex: number;
  setActiveFleetIndex: (index: number) => void;
  onUpdateFleet: (updatedFleet: Fleet) => void;
  selectedStage: StageData;
  onSelectStage: (stage: StageData) => void;
  onOpenAdvisor: () => void;
}

export const FleetView: React.FC<FleetViewProps> = ({
  fleets,
  activeFleetIndex,
  setActiveFleetIndex,
  onUpdateFleet,
  selectedStage,
  onSelectStage,
  onOpenAdvisor,
}) => {
  const currentFleet = fleets[activeFleetIndex] || fleets[0];

  // Ship Picker Modal state
  const [shipPickerState, setShipPickerState] = useState<{
    isOpen: boolean;
    position: PositionType;
    slotIndex: number;
    currentShipId?: string;
  }>({
    isOpen: false,
    position: 'main',
    slotIndex: 0,
  });

  // Equipment Picker Modal state
  const [equipPickerState, setEquipPickerState] = useState<{
    isOpen: boolean;
    position: PositionType;
    shipSlotIndex: number;
    equipSlotIndex: number;
    currentEquippedItem?: EquippedItem | null;
    slotName: string;
    allowedCategories: any[];
  }>({
    isOpen: false,
    position: 'main',
    shipSlotIndex: 0,
    equipSlotIndex: 0,
    slotName: '',
    allowedCategories: [],
  });

  // Ship Training Detail Modal state
  const [trainingModalState, setTrainingModalState] = useState<{
    isOpen: boolean;
    position: PositionType;
    slotIndex: number;
  }>({
    isOpen: false,
    position: 'main',
    slotIndex: 0,
  });

  const fleetStats = calculateFleetStats(currentFleet, selectedStage);

  // Handle ship placement
  const handleSelectShip = (baseData: ShipBaseData) => {
    const { position, slotIndex } = shipPickerState;
    const skills = getShipSkills(baseData);
    const isPR = baseData.rarity === 'PR' || baseData.rarity === 'DR';

    const newInstance: ShipInstance = {
      instanceId: `inst-${Date.now()}-${Math.random()}`,
      shipId: baseData.id,
      level: 125,
      currentExp: 0,
      skillLevels: skills.map(() => 10),
      strengthenLevel: isPR ? 30 : undefined,
      fateSimLevel: isPR ? 5 : undefined,
      affection: 'love',
      isRetrofit: !!baseData.hasRetrofit,
      equipment: [null, null, null, null, null],
    };

    const updated = { ...currentFleet };
    if (position === 'main') {
      const arr = [...updated.mainFleet];
      arr[slotIndex] = newInstance;
      updated.mainFleet = arr;
    } else if (position === 'vanguard') {
      const arr = [...updated.vanguardFleet];
      arr[slotIndex] = newInstance;
      updated.vanguardFleet = arr;
    } else {
      const arr = [...updated.subFleet];
      arr[slotIndex] = newInstance;
      updated.subFleet = arr;
    }

    onUpdateFleet(updated);
  };

  // Handle ship instance direct update from Training Modal
  const handleUpdateShipInstance = (updatedInstance: ShipInstance) => {
    const { position, slotIndex } = trainingModalState;
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[slotIndex]) {
      targetArr[slotIndex] = updatedInstance;
      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Handle ship removal
  const handleRemoveShip = (position: PositionType, slotIndex: number) => {
    const updated = { ...currentFleet };
    if (position === 'main') {
      const arr = [...updated.mainFleet];
      arr[slotIndex] = null;
      updated.mainFleet = arr;
    } else if (position === 'vanguard') {
      const arr = [...updated.vanguardFleet];
      arr[slotIndex] = null;
      updated.vanguardFleet = arr;
    } else {
      const arr = [...updated.subFleet];
      arr[slotIndex] = null;
      updated.subFleet = arr;
    }
    onUpdateFleet(updated);
  };

  // Handle ship level update
  const handleUpdateLevel = (position: PositionType, slotIndex: number, level: number) => {
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[slotIndex]) {
      targetArr[slotIndex] = {
        ...targetArr[slotIndex]!,
        level: Math.max(1, Math.min(125, level)),
      };
      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Handle ship affection update
  const handleUpdateAffection = (
    position: PositionType,
    slotIndex: number,
    affection: AffectionLevel
  ) => {
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[slotIndex]) {
      targetArr[slotIndex] = {
        ...targetArr[slotIndex]!,
        affection,
      };
      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Handle retrofit toggle
  const handleToggleRetrofit = (position: PositionType, slotIndex: number) => {
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[slotIndex]) {
      targetArr[slotIndex] = {
        ...targetArr[slotIndex]!,
        isRetrofit: !targetArr[slotIndex]!.isRetrofit,
      };
      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Handle equipment selection
  const handleSelectEquipment = (equippedItem: EquippedItem) => {
    const { position, shipSlotIndex, equipSlotIndex } = equipPickerState;
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[shipSlotIndex]) {
      const gearArr = [...targetArr[shipSlotIndex]!.equipment];
      gearArr[equipSlotIndex] = equippedItem;
      targetArr[shipSlotIndex] = {
        ...targetArr[shipSlotIndex]!,
        equipment: gearArr,
      };

      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Handle equipment removal
  const handleRemoveEquipment = (
    position: PositionType,
    shipSlotIndex: number,
    equipSlotIndex: number
  ) => {
    const updated = { ...currentFleet };
    const targetArr =
      position === 'main'
        ? [...updated.mainFleet]
        : position === 'vanguard'
        ? [...updated.vanguardFleet]
        : [...updated.subFleet];

    if (targetArr[shipSlotIndex]) {
      const gearArr = [...targetArr[shipSlotIndex]!.equipment];
      gearArr[equipSlotIndex] = null;
      targetArr[shipSlotIndex] = {
        ...targetArr[shipSlotIndex]!,
        equipment: gearArr,
      };

      if (position === 'main') updated.mainFleet = targetArr;
      else if (position === 'vanguard') updated.vanguardFleet = targetArr;
      else updated.subFleet = targetArr;
      onUpdateFleet(updated);
    }
  };

  // Quick batch preset equipment apply
  const handleBatchEquipPreset = (presetType: 'general' | 'boss_heavy' | 'anti_air' | 'asw') => {
    const updated = { ...currentFleet };

    const applyToShip = (ship: ShipInstance | null) => {
      if (!ship) return null;
      let newGear: (EquippedItem | null)[] = [...ship.equipment];

      if (presetType === 'anti_air') {
        // Equip High Performance Anti-Air Radar & STAAG / Sextuple
        newGear[2] = { equipmentId: 'aa-sextuple-bofors-ur', enhancementLevel: 13 };
        newGear[4] = { equipmentId: 'aux-high-aa-radar-ssr', enhancementLevel: 13 };
      } else if (presetType === 'asw') {
        // Equip Hedgehog & Hydraulic Steering
        newGear[3] = { equipmentId: 'aux-hedgehog-ssr', enhancementLevel: 13 };
        newGear[4] = { equipmentId: 'aux-hydraulic-steering-ssr', enhancementLevel: 13 };
      } else if (presetType === 'boss_heavy') {
        // High damage AP / Wyvern / Fire control
        if (ship.equipment[0]) newGear[0] = { equipmentId: 'bb-gun-457-ur', enhancementLevel: 13 };
        newGear[3] = { equipmentId: 'aux-hp-fire-control-ur', enhancementLevel: 13 };
        newGear[4] = { equipmentId: 'aux-type1-ap-ssr', enhancementLevel: 13 };
      }
      return { ...ship, equipment: newGear };
    };

    updated.mainFleet = updated.mainFleet.map(applyToShip);
    updated.vanguardFleet = updated.vanguardFleet.map(applyToShip);
    onUpdateFleet(updated);
  };

  const isSubmarineFleet = currentFleet.type === 'submarine';

  return (
    <div className="space-y-6">
      {/* Fleet Tabs (第1艦隊〜第4艦隊 / 潜水艦隊) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
          {fleets.map((fleet, idx) => (
            <button
              key={fleet.id}
              onClick={() => setActiveFleetIndex(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeFleetIndex === idx
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30 border border-cyan-400/40'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <span>{fleet.name}</span>
              <span className="text-[10px] opacity-75 font-mono">
                (
                {fleet.type === 'submarine'
                  ? fleet.subFleet.filter(Boolean).length
                  : fleet.mainFleet.filter(Boolean).length + fleet.vanguardFleet.filter(Boolean).length}
                隻)
              </span>
            </button>
          ))}
        </div>

        {/* Quick Tools & AI Advisor */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={onOpenAdvisor}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-slate-950 border border-amber-400/40 text-xs font-black shadow-md shadow-amber-500/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 fill-slate-950 text-slate-950 animate-pulse" />
            <span>AI戦術アドバイザー & 最適編成</span>
          </button>

          {/* Preset Gear Batch Dropdown */}
          <select
            onChange={(e) => {
              if (e.target.value) {
                handleBatchEquipPreset(e.target.value as any);
                e.target.value = '';
              }
            }}
            defaultValue=""
            className="bg-slate-950 text-xs font-bold text-cyan-300 border border-slate-700 rounded-xl px-2.5 py-1.5 focus:outline-none"
          >
            <option value="" disabled>
              ⚡ 装備一括推奨適用...
            </option>
            <option value="boss_heavy">ボス戦 (徹甲弾・火器管制)</option>
            <option value="anti_air">13章/15章 防空・対空特化</option>
            <option value="asw">14章 夜戦・対潜ヘッジホッグ</option>
          </select>
        </div>
      </div>

      {/* Tactical Stats HUD (制空値・燃料・速力・対潜) */}
      <FleetStatsSummary
        stats={fleetStats}
        selectedStage={selectedStage}
        onSelectStage={onSelectStage}
        onOpenAdvisor={onOpenAdvisor}
      />

      {/* Fleet Formation Layout */}
      {!isSubmarineFleet ? (
        <div className="space-y-8">
          {/* Main Fleet Section (主力艦隊: 旗艦, 上段, 下段) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                <h3 className="text-sm sm:text-base font-black text-white tracking-wider">
                  主力艦隊 (MAIN FLEET)
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  [旗艦 / 上段 / 下段]
                </span>
              </div>

              <div className="text-xs text-slate-400 font-mono">
                主力消費: <span className="text-yellow-400 font-bold">{fleetStats.mainOilCost}</span> 燃
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Slot 0: Flagship (旗艦) */}
              <ShipCard
                position="main"
                slotIndex={0}
                slotLabel="👑 主力・旗艦 (Flagship)"
                shipInstance={currentFleet.mainFleet[0]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 0,
                    currentShipId: currentFleet.mainFleet[0]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('main', 0)}
                onUpdateLevel={(lvl) => handleUpdateLevel('main', 0, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('main', 0, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('main', 0)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 0,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.mainFleet[0];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'main',
                    shipSlotIndex: 0,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('main', 0, eqIdx)}
              />

              {/* Slot 1: Top (上段) */}
              <ShipCard
                position="main"
                slotIndex={1}
                slotLabel="主力・上段 (Top)"
                shipInstance={currentFleet.mainFleet[1]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 1,
                    currentShipId: currentFleet.mainFleet[1]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('main', 1)}
                onUpdateLevel={(lvl) => handleUpdateLevel('main', 1, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('main', 1, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('main', 1)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 1,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.mainFleet[1];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'main',
                    shipSlotIndex: 1,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('main', 1, eqIdx)}
              />

              {/* Slot 2: Bottom (下段) */}
              <ShipCard
                position="main"
                slotIndex={2}
                slotLabel="主力・下段 (Bottom)"
                shipInstance={currentFleet.mainFleet[2]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 2,
                    currentShipId: currentFleet.mainFleet[2]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('main', 2)}
                onUpdateLevel={(lvl) => handleUpdateLevel('main', 2, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('main', 2, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('main', 2)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'main',
                    slotIndex: 2,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.mainFleet[2];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'main',
                    shipSlotIndex: 2,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('main', 2, eqIdx)}
              />
            </div>
          </div>

          {/* Vanguard Fleet Section (前衛艦隊: 先頭/タンク, 中央, 殿) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                <h3 className="text-sm sm:text-base font-black text-white tracking-wider">
                  前衛艦隊 (VANGUARD FLEET)
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  [先頭(タンク) / 中央 / 殿]
                </span>
              </div>

              <div className="text-xs text-slate-400 font-mono">
                前衛消費: <span className="text-yellow-400 font-bold">{fleetStats.vanguardOilCost}</span> 燃
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Slot 0: Lead / Tank (先頭) */}
              <ShipCard
                position="vanguard"
                slotIndex={0}
                slotLabel="🛡️ 前衛・先頭 (Lead/Tank)"
                shipInstance={currentFleet.vanguardFleet[0]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 0,
                    currentShipId: currentFleet.vanguardFleet[0]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('vanguard', 0)}
                onUpdateLevel={(lvl) => handleUpdateLevel('vanguard', 0, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('vanguard', 0, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('vanguard', 0)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 0,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.vanguardFleet[0];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    shipSlotIndex: 0,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('vanguard', 0, eqIdx)}
              />

              {/* Slot 1: Center (中央) */}
              <ShipCard
                position="vanguard"
                slotIndex={1}
                slotLabel="前衛・中央 (Center)"
                shipInstance={currentFleet.vanguardFleet[1]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 1,
                    currentShipId: currentFleet.vanguardFleet[1]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('vanguard', 1)}
                onUpdateLevel={(lvl) => handleUpdateLevel('vanguard', 1, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('vanguard', 1, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('vanguard', 1)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 1,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.vanguardFleet[1];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    shipSlotIndex: 1,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('vanguard', 1, eqIdx)}
              />

              {/* Slot 2: Rear (殿) */}
              <ShipCard
                position="vanguard"
                slotIndex={2}
                slotLabel="前衛・殿 (Rear)"
                shipInstance={currentFleet.vanguardFleet[2]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 2,
                    currentShipId: currentFleet.vanguardFleet[2]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('vanguard', 2)}
                onUpdateLevel={(lvl) => handleUpdateLevel('vanguard', 2, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('vanguard', 2, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('vanguard', 2)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'vanguard',
                    slotIndex: 2,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.vanguardFleet[2];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'vanguard',
                    shipSlotIndex: 2,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('vanguard', 2, eqIdx)}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Submarine Fleet Layout */
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400/50" />
              <h3 className="text-sm sm:text-base font-black text-white tracking-wider">
                潜水艦隊 (SUBMARINE FLEET)
              </h3>
              <span className="text-xs text-slate-400 font-mono">[旗艦 / 随伴1 / 随伴2]</span>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              潜水消費: <span className="text-yellow-400 font-bold">{fleetStats.subOilCost}</span> 燃
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((slotIdx) => (
              <ShipCard
                key={slotIdx}
                position="sub"
                slotIndex={slotIdx}
                slotLabel={
                  slotIdx === 0
                    ? '👑 潜水旗艦 (Flagship)'
                    : `潜水随伴 ${slotIdx} (Wing ${slotIdx})`
                }
                shipInstance={currentFleet.subFleet[slotIdx]}
                onSelectShip={() =>
                  setShipPickerState({
                    isOpen: true,
                    position: 'sub',
                    slotIndex: slotIdx,
                    currentShipId: currentFleet.subFleet[slotIdx]?.shipId,
                  })
                }
                onRemoveShip={() => handleRemoveShip('sub', slotIdx)}
                onUpdateLevel={(lvl) => handleUpdateLevel('sub', slotIdx, lvl)}
                onUpdateAffection={(aff) => handleUpdateAffection('sub', slotIdx, aff)}
                onToggleRetrofit={() => handleToggleRetrofit('sub', slotIdx)}
                onOpenTrainingDetails={() =>
                  setTrainingModalState({
                    isOpen: true,
                    position: 'sub',
                    slotIndex: slotIdx,
                  })
                }
                onOpenEquipmentPicker={(eqIdx) => {
                  const inst = currentFleet.subFleet[slotIdx];
                  if (!inst) return;
                  const base = SHIP_MAP.get(inst.shipId);
                  const slotConfig = base?.slots[eqIdx];
                  setEquipPickerState({
                    isOpen: true,
                    position: 'sub',
                    shipSlotIndex: slotIdx,
                    equipSlotIndex: eqIdx,
                    currentEquippedItem: inst.equipment[eqIdx],
                    slotName: slotConfig?.name || `スロット ${eqIdx + 1}`,
                    allowedCategories: slotConfig?.allowedCategories || [],
                  });
                }}
                onRemoveEquipment={(eqIdx) => handleRemoveEquipment('sub', slotIdx, eqIdx)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Ship Picker Modal */}
      <ShipPickerModal
        isOpen={shipPickerState.isOpen}
        onClose={() => setShipPickerState((prev) => ({ ...prev, isOpen: false }))}
        onSelectShip={handleSelectShip}
        allowedPosition={shipPickerState.position}
        currentShipId={shipPickerState.currentShipId}
      />

      {/* Equipment Picker Modal */}
      <EquipmentPickerModal
        isOpen={equipPickerState.isOpen}
        onClose={() => setEquipPickerState((prev) => ({ ...prev, isOpen: false }))}
        onSelectEquipment={handleSelectEquipment}
        allowedCategories={equipPickerState.allowedCategories}
        currentEquippedItem={equipPickerState.currentEquippedItem}
        slotName={equipPickerState.slotName}
      />

      {/* Ship Training Detail Modal */}
      <ShipTrainingDetailModal
        isOpen={trainingModalState.isOpen}
        onClose={() => setTrainingModalState((prev) => ({ ...prev, isOpen: false }))}
        shipInstance={
          trainingModalState.position === 'main'
            ? currentFleet.mainFleet[trainingModalState.slotIndex]
            : trainingModalState.position === 'vanguard'
            ? currentFleet.vanguardFleet[trainingModalState.slotIndex]
            : currentFleet.subFleet[trainingModalState.slotIndex]
        }
        onUpdateShipInstance={handleUpdateShipInstance}
        selectedStage={selectedStage}
      />
    </div>
  );
};
