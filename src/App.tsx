/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Fleet, StageData } from './types';
import { INITIAL_PRESET_FLEETS } from './data/presetFleets';
import { STAGES_DATA } from './data/stagesData';
import { Navbar, ActiveTab } from './components/Navbar';
import { FleetView } from './components/FleetBuilder/FleetView';
import { EquipmentManagerView } from './components/Equipment/EquipmentManagerView';
import { ExpCalculatorView } from './components/ExpCalculator/ExpCalculatorView';
import { PRShipResearchView } from './components/ExpCalculator/PRShipResearchView';
import { ShipDatabaseView } from './components/ShipDatabase/ShipDatabaseView';
import { AIAdvisorModal } from './components/AIAdvisor/AIAdvisorModal';
import { ExportImportModal } from './components/Common/ExportImportModal';
import { PresetSelectorModal } from './components/Common/PresetSelectorModal';

const LOCAL_STORAGE_KEY = 'azurlane_fleet_manager_fleets_v1';

export default function App() {
  // Navigation tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('fleet');

  // Fleets state
  const [fleets, setFleets] = useState<Fleet[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load fleets from localStorage:', e);
    }
    return INITIAL_PRESET_FLEETS;
  });

  const [activeFleetIndex, setActiveFleetIndex] = useState<number>(0);

  // Selected Target Stage
  const [selectedStage, setSelectedStage] = useState<StageData>(
    STAGES_DATA.find((s) => s.id === '12-4') || STAGES_DATA[0]
  );

  // Modals state
  const [isAdvisorOpen, setIsAdvisorOpen] = useState<boolean>(false);
  const [isExportImportOpen, setIsExportImportOpen] = useState<boolean>(false);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState<boolean>(false);

  // Persist fleets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fleets));
    } catch (e) {
      console.error('Failed to save fleets to localStorage:', e);
    }
  }, [fleets]);

  // Update current active fleet
  const handleUpdateFleet = (updatedFleet: Fleet) => {
    setFleets((prev) => {
      const newFleets = [...prev];
      newFleets[activeFleetIndex] = updatedFleet;
      return newFleets;
    });
  };

  // Reset current fleet to empty
  const handleResetCurrentFleet = () => {
    if (window.confirm('現在の艦隊編成をクリアしますか？')) {
      const current = fleets[activeFleetIndex];
      const emptyFleet: Fleet = {
        ...current,
        mainFleet: [null, null, null],
        vanguardFleet: [null, null, null],
        subFleet: [null, null, null],
      };
      handleUpdateFleet(emptyFleet);
    }
  };

  // Replace current fleet with a selected preset
  const handleSelectPreset = (presetFleet: Fleet) => {
    const cloned: Fleet = JSON.parse(JSON.stringify(presetFleet));
    cloned.id = `fleet-${Date.now()}`;
    handleUpdateFleet(cloned);
  };

  // Reset all fleets to initial presets
  const handleResetAllPresets = () => {
    if (window.confirm('すべての艦隊編成を初期プリセットに復元しますか？')) {
      setFleets(JSON.parse(JSON.stringify(INITIAL_PRESET_FLEETS)));
      setActiveFleetIndex(0);
    }
  };

  // Import fleets from JSON
  const handleImportFleets = (imported: Fleet[]) => {
    setFleets(imported);
    setActiveFleetIndex(0);
  };

  const currentFleet = fleets[activeFleetIndex] || fleets[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Global Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        onOpenPresetModal={() => setIsPresetModalOpen(true)}
        onResetFleet={handleResetCurrentFleet}
        onOpenAdvisor={() => setIsAdvisorOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-6">
        {activeTab === 'fleet' && (
          <FleetView
            fleets={fleets}
            activeFleetIndex={activeFleetIndex}
            setActiveFleetIndex={setActiveFleetIndex}
            onUpdateFleet={handleUpdateFleet}
            selectedStage={selectedStage}
            onSelectStage={setSelectedStage}
            onOpenAdvisor={() => setIsAdvisorOpen(true)}
          />
        )}

        {activeTab === 'equipment' && <EquipmentManagerView />}

        {activeTab === 'exp' && (
          <ExpCalculatorView
            currentFleet={currentFleet}
            selectedStage={selectedStage}
            onSelectStage={setSelectedStage}
          />
        )}

        {activeTab === 'pr' && (
          <PRShipResearchView
            currentFleet={currentFleet}
            selectedStage={selectedStage}
          />
        )}

        {activeTab === 'database' && <ShipDatabaseView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p>
          Azur Lane Fleet & EXP Manager • アズールレーン 艦隊編成・経験値・装備総合管理ツール
        </p>
        <p className="text-[11px] text-slate-600">
          参考: AzurLaneFleet (x94fujo6rpg.github.io/AzurLaneFleet) • 燃料上限・制空値・計画艦EXP計算対応
        </p>
      </footer>

      {/* AI Advisor Modal */}
      <AIAdvisorModal
        isOpen={isAdvisorOpen}
        onClose={() => setIsAdvisorOpen(false)}
        currentFleet={currentFleet}
        selectedStage={selectedStage}
        onApplyFleet={handleUpdateFleet}
      />

      {/* Export / Import Modal */}
      <ExportImportModal
        isOpen={isExportImportOpen}
        onClose={() => setIsExportImportOpen(false)}
        currentFleets={fleets}
        onImportFleets={handleImportFleets}
      />

      {/* Preset Selector Modal */}
      <PresetSelectorModal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        onSelectPreset={handleSelectPreset}
        onResetAllPresets={handleResetAllPresets}
      />
    </div>
  );
}
