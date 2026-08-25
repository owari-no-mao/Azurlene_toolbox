import React, { useState, useMemo } from 'react';
import { Fleet, StageData } from '../../types';
import { PR_RESEARCH_EXP } from '../../data/expTables';
import { STAGES_DATA } from '../../data/stagesData';
import { SHIP_MAP } from '../../utils/calcUtils';
import { ShipAvatar } from '../Common/ShipAvatar';
import {
  Compass,
  Zap,
  Droplet,
  CheckCircle2,
  AlertTriangle,
  Award,
  Layers,
} from 'lucide-react';

interface PRShipResearchViewProps {
  currentFleet: Fleet;
  selectedStage: StageData;
}

interface PRShipConfig {
  id: string;
  name: string;
  series: string;
  faction: string;
  targetPosition: 'main' | 'vanguard';
  targetFactions: string[];
  avatarUrl: string;
  historicalNote: string;
}

const PR_SHIPS_LIST: PRShipConfig[] = [
  {
    id: 'plymouth',
    name: 'プリマス (Plymouth)',
    series: '第5期計画艦 (DR)',
    faction: 'Royal Navy',
    targetPosition: 'vanguard',
    targetFactions: ['Royal Navy'],
    avatarUrl: SHIP_MAP.get('plymouth')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/HMS_Belfast_%28C35%29_underway_in_1944.jpg/480px-HMS_Belfast_%28C35%29_underway_in_1944.jpg',
    historicalNote: 'イギリス海軍 1945年計画 ミノタウロス級軽巡洋艦案',
  },
  {
    id: 'hindenburg',
    name: 'ヒンデンブルク (Hindenburg)',
    series: '第6期計画艦 (DR)',
    faction: 'Iron Blood',
    targetPosition: 'vanguard',
    targetFactions: ['Iron Blood'],
    avatarUrl: SHIP_MAP.get('hindenburg')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Prinz_Eugen_underway_c1941.jpg/480px-Prinz_Eugen_underway_c1941.jpg',
    historicalNote: 'ドイツ海軍 P級装甲艦 / 20.3cm連装砲4基重巡洋艦発展計画案',
  },
  {
    id: 'aegir',
    name: 'エーギル (Ägir)',
    series: '第4期計画艦 (DR)',
    faction: 'Iron Blood',
    targetPosition: 'vanguard',
    targetFactions: ['Iron Blood'],
    avatarUrl: SHIP_MAP.get('aegir')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Scharnhorst_underway_1939.jpg/480px-Scharnhorst_underway_1939.jpg',
    historicalNote: 'ドイツ海軍 O級巡洋戦艦 / 超甲巡計画案',
  },
  {
    id: 'hakuryu',
    name: '白龍 (Hakuryuu)',
    series: '第4期計画艦 (DR)',
    faction: 'Sakura Empire',
    targetPosition: 'main',
    targetFactions: ['Sakura Empire'],
    avatarUrl: SHIP_MAP.get('hakuryu')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Japanese_aircraft_carrier_Taiho.jpg/480px-Japanese_aircraft_carrier_Taiho.jpg',
    historicalNote: '大日本帝国海軍 改大鳳型 (G14/G15) 装甲大型正規空母計画案',
  },
  {
    id: 'kearsarge',
    name: 'キアサージ (Kearsarge)',
    series: '第6期計画艦 (DR)',
    faction: 'Eagle Union',
    targetPosition: 'main',
    targetFactions: ['Eagle Union'],
    avatarUrl: SHIP_MAP.get('kearsarge')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/USS_Iowa_%28BB-61%29_underway_in_1984.jpg/480px-USS_Iowa_%28BB-61%29_underway_in_1984.jpg',
    historicalNote: '米ギブス＆コックス社 航空戦艦構想 (Design B/C 複合ハイブリッド艦案)',
  },
  {
    id: 'anchorage',
    name: 'アンカレッジ (Anchorage)',
    series: '第4期計画艦 (PR)',
    faction: 'Eagle Union',
    targetPosition: 'vanguard',
    targetFactions: ['Eagle Union'],
    avatarUrl: SHIP_MAP.get('anchorage')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/USS_Baltimore_%28CA-68%29_off_the_Mare_Island_Naval_Shipyard%2C_California_%28USA%29%2C_on_18_July_1943_%28NH_97475%29.jpg/480px-USS_Baltimore_%28CA-68%29_off_the_Mare_Island_Naval_Shipyard%2C_California_%28USA%29%2C_on_18_July_1943_%28NH_97475%29.jpg',
    historicalNote: '米海軍 CA-B 前期ボルチモア級重巡洋艦計画案',
  },
  {
    id: 'brest',
    name: 'ブレスト (Brest)',
    series: '第5期計画艦 (DR)',
    faction: 'Iris Libre',
    targetPosition: 'vanguard',
    targetFactions: ['Iris Libre', 'Vichya Dominion'],
    avatarUrl: SHIP_MAP.get('brest')?.avatarUrl || 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Dunkerque_1937.jpg/480px-Dunkerque_1937.jpg',
    historicalNote: 'フランス海軍 ダンケルク級発展型 超巡洋艦計画案',
  },
];

export const PRShipResearchView: React.FC<PRShipResearchViewProps> = ({
  currentFleet,
  selectedStage,
}) => {
  const [selectedPRId, setSelectedPRId] = useState<string>('plymouth');
  const [phase1CurrentExp, setPhase1CurrentExp] = useState<number>(0);
  const [phase2CurrentExp, setPhase2CurrentExp] = useState<number>(0);

  const prShip = PR_SHIPS_LIST.find((s) => s.id === selectedPRId) || PR_SHIPS_LIST[0];

  // Count matching ships in current fleet that contribute to this PR ship's EXP
  const contributingShips = useMemo(() => {
    const list: { name: string; position: string }[] = [];

    const shipsToInspect =
      prShip.targetPosition === 'main' ? currentFleet.mainFleet : currentFleet.vanguardFleet;

    shipsToInspect.forEach((inst, idx) => {
      if (!inst) return;
      const base = SHIP_MAP.get(inst.shipId);
      if (!base) return;

      if (prShip.targetFactions.includes(base.faction)) {
        list.push({
          name: base.japaneseName,
          position:
            prShip.targetPosition === 'main'
              ? idx === 0
                ? '旗艦'
                : `主力${idx}`
              : idx === 0
              ? '前衛先頭'
              : `前衛${idx}`,
        });
      }
    });

    return list;
  }, [prShip, currentFleet]);

  const multiplier = Math.max(1, contributingShips.length);

  // Calculations for Phase 1 (1M) and Phase 2 (2M)
  const prCalc = useMemo(() => {
    const phase1Remaining = Math.max(0, PR_RESEARCH_EXP.phase1 - phase1CurrentExp);
    const phase2Remaining = Math.max(0, PR_RESEARCH_EXP.phase2 - phase2CurrentExp);
    const totalRemaining = phase1Remaining + phase2Remaining;

    // Base EXP generated per battle across all contributing ships
    // (Assuming 1.2x Morale buff as standard for farming)
    const baseExpPerBattle = selectedStage.baseExp * 1.2 * multiplier;
    const baseExpPerRun =
      baseExpPerBattle * selectedStage.mobBattles +
      selectedStage.baseExp * 1.5 * 1.2 * multiplier; // Boss bonus

    const runsForPhase1 = Math.ceil(phase1Remaining / baseExpPerRun);
    const runsForPhase2 = Math.ceil(phase2Remaining / baseExpPerRun);
    const totalRuns = runsForPhase1 + runsForPhase2;

    const oilPerRun =
      selectedStage.oilCapMob * selectedStage.mobBattles + selectedStage.oilCapBoss;
    const totalOil = totalRuns * oilPerRun;

    return {
      phase1Remaining,
      phase2Remaining,
      totalRemaining,
      baseExpPerRun,
      runsForPhase1,
      runsForPhase2,
      totalRuns,
      totalOil,
    };
  }, [
    prShip,
    phase1CurrentExp,
    phase2CurrentExp,
    selectedStage,
    multiplier,
  ]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-black text-white">
              特別計画艦・開発ドックEXPシミュレーター
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            第1段階 (1,000,000 EXP) & 第2段階 (2,000,000 EXP) の必要周回数・対象艦隊貢献度を自動計算
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 shrink-0">
          <span className="text-xs text-slate-400 font-bold">開発対象:</span>
          <select
            value={selectedPRId}
            onChange={(e) => {
              setSelectedPRId(e.target.value);
              setPhase1CurrentExp(0);
              setPhase2CurrentExp(0);
            }}
            className="bg-slate-900 text-xs font-bold text-purple-300 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-purple-500"
          >
            {PR_SHIPS_LIST.map((ship) => (
              <option key={ship.id} value={ship.id}>
                {ship.name} ({ship.series})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: PR Ship Status & Fleet Contribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
          <div className="flex items-center gap-3">
            <ShipAvatar
              src={prShip.avatarUrl}
              alt={prShip.name}
              hullType={prShip.targetPosition === 'main' ? 'BB' : 'CA'}
              rarity="DR"
              className="w-16 h-16 rounded-xl"
            />
            <div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                {prShip.series}
              </span>
              <h3 className="text-base font-black text-white mt-1">{prShip.name}</h3>
              <p className="text-[11px] text-amber-300/90 font-medium">
                ⚓ {prShip.historicalNote}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                対象: {prShip.targetFactions.join(' / ')} {prShip.targetPosition === 'main' ? '主力艦' : '前衛艦'}
              </p>
            </div>
          </div>

          {/* Current Fleet Contribution Checker */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300">編成内の有効対象艦:</span>
              <span
                className={`font-mono px-2 py-0.5 rounded text-xs ${
                  contributingShips.length > 0
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                {contributingShips.length} 隻 (倍率 x{contributingShips.length})
              </span>
            </div>

            {contributingShips.length > 0 ? (
              <div className="space-y-1 pt-1">
                {contributingShips.map((c, i) => (
                  <div
                    key={i}
                    className="text-xs flex items-center justify-between text-slate-300 bg-slate-900/80 px-2 py-1 rounded"
                  >
                    <span>{c.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">[{c.position}]</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-rose-400 flex items-center gap-1.5 pt-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>現在の編成に対象となる艦船がいません。</span>
              </div>
            )}
          </div>

          {/* Progress Sliders */}
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-bold">第1段階 収集進捗:</span>
                <span className="text-purple-300 font-mono font-bold">
                  {phase1CurrentExp.toLocaleString()} / 1,000,000
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1000000"
                step="10000"
                value={phase1CurrentExp}
                onChange={(e) => setPhase1CurrentExp(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-bold">第2段階 収集進捗:</span>
                <span className="text-purple-300 font-mono font-bold">
                  {phase2CurrentExp.toLocaleString()} / 2,000,000
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2000000"
                step="20000"
                value={phase2CurrentExp}
                onChange={(e) => setPhase2CurrentExp(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Output Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Total Runs Needed */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/40 to-slate-900 border border-purple-500/40 shadow-lg">
              <div className="flex items-center justify-between text-xs text-purple-300 font-bold mb-2">
                <span>合計必要周回数 ({selectedStage.displayName})</span>
                <span className="font-mono text-white">残 {prCalc.totalRemaining.toLocaleString()} EXP</span>
              </div>
              <div className="text-3xl font-black font-mono text-purple-200">
                {prCalc.totalRuns.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-400">周</span>
              </div>
              <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                <span>第1段階: {prCalc.runsForPhase1} 周</span>
                <span>第2段階: {prCalc.runsForPhase2} 周</span>
              </div>
            </div>

            {/* Total Oil Needed */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-bold mb-2">
                <Droplet className="w-4 h-4 text-yellow-400" />
                <span>総消費燃料 (海域上限適用)</span>
              </div>
              <div className="text-3xl font-black font-mono text-yellow-300">
                {prCalc.totalOil.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-400">燃</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                1周あたり約 {Math.round(prCalc.baseExpPerRun).toLocaleString()} EXP 蓄積
              </p>
            </div>
          </div>

          {/* Efficiency Tips */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-lg space-y-3">
            <h4 className="text-xs font-black text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>計画艦EXP効率最大化の鉄則</span>
            </h4>
            <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
              <li>
                <strong className="text-white">対象陣営艦を3隻フル編成:</strong> 1戦闘で3隻分のEXPが全て計画艦開発に合算されるため、1隻編成の3倍速で完了します。
              </li>
              <li>
                <strong className="text-white">12-4 / 11-1 での周回:</strong> 燃料消費上限があるため、Lv.125の強力な対象陣営艦を3隻並べても燃料は上限でカットされます。
              </li>
              <li>
                <strong className="text-white">戦意高揚 (コンディション120-150):</strong> 寮舎の2階に対象艦を配置してコンディションを維持すると常時1.2倍のEXPが獲得可能です。
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
