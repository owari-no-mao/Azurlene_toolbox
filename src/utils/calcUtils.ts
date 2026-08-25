import {
  AffectionLevel,
  Equipment,
  Fleet,
  FleetCalculatedStats,
  ShipBaseData,
  ShipInstance,
  ShipSkillInfo,
  ShipStats,
  StageData,
} from '../types';
import { SHIPS_DATA } from '../data/shipsData';
import { EQUIPMENTS_DATA } from '../data/equipmentsData';

// Map of ship ID to base data for fast lookup
export const SHIP_MAP = new Map<string, ShipBaseData>(
  SHIPS_DATA.map((ship) => [ship.id, ship])
);

// Map of equipment ID to data for fast lookup
export const EQUIPMENT_MAP = new Map<string, Equipment>(
  EQUIPMENTS_DATA.map((eq) => [eq.id, eq])
);

export const AFFECTION_MULTIPLIERS: Record<AffectionLevel, number> = {
  normal: 1.0,
  love: 1.03,
  oath: 1.06,
  oath200: 1.09,
};

export interface ShipDetailedBreakdown {
  baseStatsAtLevel: ShipStats;
  affectionBonus: Partial<ShipStats>;
  retrofitBonus: Partial<ShipStats>;
  equipmentBonus: Partial<ShipStats>;
  finalStats: ShipStats;
  slotEfficiencies: { slotIndex: number; name: string; basePercent: number; finalPercent: number; planeCount?: number }[];
  airSuperiorityValue: number;
  combatPower: number;
  reloadTimeFactor: number; // e.g. 0.85 = takes 85% time
  fuelCost: number;
  skills: { skill: ShipSkillInfo; currentLevel: number }[];
}

/**
 * Returns structured skill info for a ship with fallback to skillsSummary
 */
export function getShipSkills(baseData: ShipBaseData): ShipSkillInfo[] {
  if (baseData.skills && baseData.skills.length > 0) {
    return baseData.skills;
  }

  // Fallback to parsing skillsSummary
  return baseData.skillsSummary.map((summary, idx) => {
    let type: 'offense' | 'defense' | 'support' | 'barrage' = 'support';
    if (summary.includes('弾幕') || summary.includes('斬撃') || summary.includes('砲撃')) {
      type = 'barrage';
    } else if (summary.includes('ダメージ軽減') || summary.includes('シールド') || summary.includes('身代わり') || summary.includes('回避')) {
      type = 'defense';
    } else if (summary.includes('火力') || summary.includes('クリティカル') || summary.includes('装甲破壊') || summary.includes('爆撃') || summary.includes('雷撃')) {
      type = 'offense';
    }

    // Split name and description if delimiter exists
    const parts = summary.split(/[「」]/);
    const skillName = parts.length >= 2 ? parts[1] : `スキル ${idx + 1}`;
    
    return {
      id: `${baseData.id}-skill-${idx + 1}`,
      name: skillName || `スキル ${idx + 1}`,
      description: summary,
      type,
      maxLevel: 10,
    };
  });
}

/**
 * Calculates detailed stat breakdown for a ship instance
 */
export function calculateDetailedShipBreakdown(instance: ShipInstance | null): ShipDetailedBreakdown | null {
  if (!instance) return null;
  const base = SHIP_MAP.get(instance.shipId);
  if (!base) return null;

  const lvl = Math.max(1, Math.min(125, instance.level));
  const levelRatio = 0.5 + 0.5 * (lvl / 125);
  const affMulti = AFFECTION_MULTIPLIERS[instance.affection] || 1.0;
  const affBonusRatio = affMulti - 1.0; // 0, 0.03, 0.06, 0.09

  // 1. Raw Base Stats at this level (without affection)
  const baseStatsAtLevel: ShipStats = {
    hp: Math.round(base.statsAt125.hp * levelRatio),
    fp: Math.round(base.statsAt125.fp * levelRatio),
    trp: Math.round(base.statsAt125.trp * levelRatio),
    aa: Math.round(base.statsAt125.aa * levelRatio),
    avi: Math.round(base.statsAt125.avi * levelRatio),
    rld: Math.round(base.statsAt125.rld * levelRatio),
    eva: Math.round(base.statsAt125.eva * levelRatio),
    spd: base.statsAt125.spd,
    acc: Math.round(base.statsAt125.acc * levelRatio),
    lk: base.statsAt125.lk,
    asw: Math.round(base.statsAt125.asw * levelRatio),
    cost: Math.max(1, Math.round(base.statsAt125.cost * (0.6 + 0.4 * (lvl / 120)))),
  };

  // 2. Affection Bonus
  const affectionBonus: Partial<ShipStats> = {
    hp: Math.round(baseStatsAtLevel.hp * affBonusRatio),
    fp: Math.round(baseStatsAtLevel.fp * affBonusRatio),
    trp: Math.round(baseStatsAtLevel.trp * affBonusRatio),
    aa: Math.round(baseStatsAtLevel.aa * affBonusRatio),
    avi: Math.round(baseStatsAtLevel.avi * affBonusRatio),
    rld: Math.round(baseStatsAtLevel.rld * affBonusRatio),
    eva: Math.round(baseStatsAtLevel.eva * affBonusRatio),
    acc: Math.round(baseStatsAtLevel.acc * affBonusRatio),
    asw: Math.round(baseStatsAtLevel.asw * affBonusRatio),
  };

  // 3. Retrofit Bonus
  const retrofitBonus: Partial<ShipStats> = {};
  if (instance.isRetrofit && base.retrofitStatsBonus) {
    for (const [k, v] of Object.entries(base.retrofitStatsBonus)) {
      if (typeof v === 'number') {
        retrofitBonus[k as keyof ShipStats] = v;
      }
    }
  }

  // 4. Equipment Bonus
  const equipmentBonus: Partial<ShipStats> = {
    hp: 0, fp: 0, trp: 0, aa: 0, avi: 0, rld: 0, eva: 0, spd: 0, acc: 0, lk: 0, asw: 0, cost: 0
  };

  instance.equipment.forEach((item) => {
    if (!item) return;
    const eq = EQUIPMENT_MAP.get(item.equipmentId);
    if (!eq || !eq.stats) return;

    const enhanceMultiplier =
      item.enhancementLevel > 10
        ? 1.0 + (item.enhancementLevel - 10) * 0.06
        : 0.7 + item.enhancementLevel * 0.03;

    for (const [key, val] of Object.entries(eq.stats)) {
      const k = key as keyof ShipStats;
      if (typeof val === 'number') {
        equipmentBonus[k] = (equipmentBonus[k] || 0) + Math.round(val * enhanceMultiplier);
      }
    }
  });

  // 5. Final Combined Stats
  const finalStats: ShipStats = {
    hp: baseStatsAtLevel.hp + (affectionBonus.hp || 0) + (retrofitBonus.hp || 0) + (equipmentBonus.hp || 0),
    fp: baseStatsAtLevel.fp + (affectionBonus.fp || 0) + (retrofitBonus.fp || 0) + (equipmentBonus.fp || 0),
    trp: baseStatsAtLevel.trp + (affectionBonus.trp || 0) + (retrofitBonus.trp || 0) + (equipmentBonus.trp || 0),
    aa: baseStatsAtLevel.aa + (affectionBonus.aa || 0) + (retrofitBonus.aa || 0) + (equipmentBonus.aa || 0),
    avi: baseStatsAtLevel.avi + (affectionBonus.avi || 0) + (retrofitBonus.avi || 0) + (equipmentBonus.avi || 0),
    rld: baseStatsAtLevel.rld + (affectionBonus.rld || 0) + (retrofitBonus.rld || 0) + (equipmentBonus.rld || 0),
    eva: baseStatsAtLevel.eva + (affectionBonus.eva || 0) + (retrofitBonus.eva || 0) + (equipmentBonus.eva || 0),
    spd: baseStatsAtLevel.spd + (equipmentBonus.spd || 0),
    acc: baseStatsAtLevel.acc + (affectionBonus.acc || 0) + (retrofitBonus.acc || 0) + (equipmentBonus.acc || 0),
    lk: baseStatsAtLevel.lk + (equipmentBonus.lk || 0),
    asw: baseStatsAtLevel.asw + (affectionBonus.asw || 0) + (retrofitBonus.asw || 0) + (equipmentBonus.asw || 0),
    cost: baseStatsAtLevel.cost,
  };

  // 6. Slot Efficiencies
  const slotEfficiencies = base.slots.map((slot, idx) => {
    let eff = slot.baseEfficiency;
    if (instance.isRetrofit && base.retrofitSlotBonus && base.retrofitSlotBonus.slotIndex === idx) {
      eff += base.retrofitSlotBonus.efficiencyAdd;
    }
    return {
      slotIndex: idx,
      name: slot.name,
      basePercent: Math.round(slot.baseEfficiency * 100),
      finalPercent: Math.round(eff * 100),
      planeCount: slot.maxCount,
    };
  });

  // 7. Air Superiority Value
  const asv = calculateShipASV(instance);

  // 8. Reload time factor = sqrt(200 / (100 + RLD * (1 + Level/1000))) approx Azur Lane Reload formula:
  // Cooldown = BaseCD * Math.sqrt(200 / (100 + RLD))
  const reloadTimeFactor = Number((Math.sqrt(200 / (100 + finalStats.rld))).toFixed(3));

  // 9. Combat power index approximation
  const combatPower = Math.round(
    finalStats.hp * 0.2 +
    finalStats.fp * 2.5 +
    finalStats.trp * 2.5 +
    finalStats.aa * 1.8 +
    finalStats.avi * 2.8 +
    finalStats.rld * 1.5 +
    finalStats.eva * 2.0 +
    finalStats.acc * 1.5 +
    asv * 3
  );

  // 10. Skills
  const baseSkills = getShipSkills(base);
  const currentSkillLevels = instance.skillLevels || baseSkills.map(() => 10);
  const skills = baseSkills.map((sk, idx) => ({
    skill: sk,
    currentLevel: currentSkillLevels[idx] !== undefined ? currentSkillLevels[idx] : 10,
  }));

  return {
    baseStatsAtLevel,
    affectionBonus,
    retrofitBonus,
    equipmentBonus,
    finalStats,
    slotEfficiencies,
    airSuperiorityValue: asv,
    combatPower,
    reloadTimeFactor,
    fuelCost: finalStats.cost,
    skills,
  };
}

/**
 * Calculates a single ship's effective stats with Level, Affection, Retrofit, and Gear
 */
export function calculateShipStats(instance: ShipInstance | null): ShipStats | null {
  if (!instance) return null;
  const base = SHIP_MAP.get(instance.shipId);
  if (!base) return null;

  const lvl = Math.max(1, Math.min(125, instance.level));
  const levelRatio = 0.5 + 0.5 * (lvl / 125);
  const affMulti = AFFECTION_MULTIPLIERS[instance.affection] || 1.0;

  // Base stats scaled with level
  const stats: ShipStats = {
    hp: Math.round(base.statsAt125.hp * levelRatio * affMulti),
    fp: Math.round(base.statsAt125.fp * levelRatio * affMulti),
    trp: Math.round(base.statsAt125.trp * levelRatio * affMulti),
    aa: Math.round(base.statsAt125.aa * levelRatio * affMulti),
    avi: Math.round(base.statsAt125.avi * levelRatio * affMulti),
    rld: Math.round(base.statsAt125.rld * levelRatio * affMulti),
    eva: Math.round(base.statsAt125.eva * levelRatio * affMulti),
    spd: base.statsAt125.spd, // Speed doesn't scale with level
    acc: Math.round(base.statsAt125.acc * levelRatio * affMulti),
    lk: base.statsAt125.lk, // Luck doesn't scale with level
    asw: Math.round(base.statsAt125.asw * levelRatio * affMulti),
    cost: Math.max(1, Math.round(base.statsAt125.cost * (0.6 + 0.4 * (lvl / 120)))),
  };

  // Add retrofit bonuses
  if (instance.isRetrofit && base.retrofitStatsBonus) {
    for (const [key, val] of Object.entries(base.retrofitStatsBonus)) {
      const k = key as keyof ShipStats;
      if (typeof val === 'number') {
        stats[k] = (stats[k] || 0) + val;
      }
    }
  }

  // Add equipment stat bonuses
  for (const item of instance.equipment) {
    if (!item) continue;
    const eq = EQUIPMENT_MAP.get(item.equipmentId);
    if (!eq || !eq.stats) continue;

    // Enhancement multiplier for stats (+10 is 1.0, +13 is 1.18x)
    const enhanceMultiplier =
      item.enhancementLevel > 10
        ? 1.0 + (item.enhancementLevel - 10) * 0.06
        : 0.7 + item.enhancementLevel * 0.03;

    for (const [key, val] of Object.entries(eq.stats)) {
      const k = key as keyof ShipStats;
      if (typeof val === 'number') {
        stats[k] = (stats[k] || 0) + Math.round(val * enhanceMultiplier);
      }
    }
  }

  return stats;
}

/**
 * Calculates Air Superiority Value (制空値 ASV) for a single ship
 */
export function calculateShipASV(instance: ShipInstance | null): number {
  if (!instance) return 0;
  const base = SHIP_MAP.get(instance.shipId);
  if (!base) return 0;

  const stats = calculateShipStats(instance);
  if (!stats || stats.avi <= 0) return 0;

  let totalShipAsv = 0;

  instance.equipment.forEach((item, slotIndex) => {
    if (!item) return;
    const eq = EQUIPMENT_MAP.get(item.equipmentId);
    if (!eq || !eq.airPower) return;

    const slotConfig = base.slots[slotIndex];
    const planeCount = slotConfig?.maxCount || 3;
    const efficiency = slotConfig?.baseEfficiency || 1.0;

    // Enhancement bonus to air power
    const enhanceBonus = 1 + item.enhancementLevel * 0.04;

    // Azur Lane Air Superiority Value Formula:
    // ASV = PlaneAirPower * PlaneCount * (1 + AVI/100) * (Level/100) / 100 * Efficiency
    const asv =
      ((eq.airPower * planeCount * (1 + stats.avi / 100) * (instance.level / 100)) / 10) *
      efficiency *
      enhanceBonus;

    totalShipAsv += Math.round(asv);
  });

  return totalShipAsv;
}

/**
 * Calculates comprehensive fleet statistics
 */
export function calculateFleetStats(fleet: Fleet, currentStage?: StageData): FleetCalculatedStats {
  const result: FleetCalculatedStats = {
    totalHp: 0,
    totalFp: 0,
    totalTrp: 0,
    totalAa: 0,
    totalAvi: 0,
    totalRld: 0,
    totalAsw: 0,
    fleetSpeed: 0,
    airSuperiorityValue: 0,
    oilCostPerBattle: 0,
    oilCostFullClear: 0,
    mainOilCost: 0,
    vanguardOilCost: 0,
    subOilCost: 0,
    shipCount: 0,
  };

  const vanguardSpeeds: number[] = [];
  let vanguardSpeedAux = 0;

  // Process Main fleet
  fleet.mainFleet.forEach((ship) => {
    if (!ship) return;
    const stats = calculateShipStats(ship);
    if (!stats) return;

    result.totalHp += stats.hp;
    result.totalFp += stats.fp;
    result.totalTrp += stats.trp;
    result.totalAa += stats.aa;
    result.totalAvi += stats.avi;
    result.totalRld += stats.rld;
    result.totalAsw += stats.asw;
    result.mainOilCost += stats.cost;
    result.airSuperiorityValue += calculateShipASV(ship);
    result.shipCount += 1;
  });

  // Process Vanguard fleet
  fleet.vanguardFleet.forEach((ship) => {
    if (!ship) return;
    const stats = calculateShipStats(ship);
    if (!stats) return;

    result.totalHp += stats.hp;
    result.totalFp += stats.fp;
    result.totalTrp += stats.trp;
    result.totalAa += stats.aa;
    result.totalAvi += stats.avi;
    result.totalRld += stats.rld;
    result.totalAsw += stats.asw;
    result.vanguardOilCost += stats.cost;
    result.airSuperiorityValue += calculateShipASV(ship);
    result.shipCount += 1;

    vanguardSpeeds.push(stats.spd);

    // Check for speed equipment like Beaver Squad Tag
    ship.equipment.forEach((item) => {
      if (!item) return;
      const eq = EQUIPMENT_MAP.get(item.equipmentId);
      if (eq?.stats.spd) {
        vanguardSpeedAux += eq.stats.spd;
      }
    });
  });

  // Process Submarine fleet
  fleet.subFleet.forEach((ship) => {
    if (!ship) return;
    const stats = calculateShipStats(ship);
    if (!stats) return;

    result.totalHp += stats.hp;
    result.totalFp += stats.fp;
    result.totalTrp += stats.trp;
    result.subOilCost += stats.cost;
    result.shipCount += 1;
  });

  // Calculate fleet speed formula
  if (vanguardSpeeds.length > 0) {
    const avgVanguardSpd =
      vanguardSpeeds.reduce((a, b) => a + b, 0) / vanguardSpeeds.length;
    // Azur Lane Speed penalty: avg * (1 - (N-1)*0.02)
    const penalty = 1 - (vanguardSpeeds.length - 1) * 0.02;
    result.fleetSpeed = Math.round((avgVanguardSpd * penalty + vanguardSpeedAux) * 10) / 10;
  }

  // Base oil cost per battle (Main + Vanguard)
  result.oilCostPerBattle = result.mainOilCost + result.vanguardOilCost;

  // Calculate full clear oil cost with stage oil caps if available
  if (currentStage) {
    const effectiveMobOil = Math.min(result.oilCostPerBattle, currentStage.oilCapMob);
    const effectiveBossOil = Math.min(result.oilCostPerBattle, currentStage.oilCapBoss);
    result.oilCostFullClear =
      effectiveMobOil * currentStage.mobBattles + effectiveBossOil + (result.subOilCost > 0 ? result.subOilCost : 0);
  } else {
    result.oilCostFullClear = result.oilCostPerBattle * 6; // Standard 6 battles
  }

  return result;
}

/**
 * Compares fleet ASV against stage recommended ASV and returns status
 */
export function getAirSuperiorityState(
  fleetAsv: number,
  stageRecAsv: number
): {
  status: 'Air Supremacy' | 'Air Superiority' | 'Air Parity' | 'Air Incapability' | 'Air Denial';
  japaneseStatus: string;
  color: string;
  multiplier: number;
} {
  if (stageRecAsv <= 0) {
    return {
      status: 'Air Supremacy',
      japaneseStatus: '制空権確保 (脅威なし)',
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20',
      multiplier: 1.2,
    };
  }

  const ratio = fleetAsv / stageRecAsv;

  if (ratio >= 1.3) {
    return {
      status: 'Air Supremacy',
      japaneseStatus: '制空権確保 (Air Supremacy)',
      color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/30',
      multiplier: 1.2,
    };
  } else if (ratio >= 1.0) {
    return {
      status: 'Air Superiority',
      japaneseStatus: '航空優勢 (Air Superiority)',
      color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/30',
      multiplier: 1.1,
    };
  } else if (ratio >= 0.7) {
    return {
      status: 'Air Parity',
      japaneseStatus: '航空均衡 (Air Parity)',
      color: 'text-amber-400 border-amber-500/40 bg-amber-950/30',
      multiplier: 1.0,
    };
  } else if (ratio >= 0.4) {
    return {
      status: 'Air Incapability',
      japaneseStatus: '航空劣勢 (Air Incapability)',
      color: 'text-orange-400 border-orange-500/40 bg-orange-950/30',
      multiplier: 0.9,
    };
  } else {
    return {
      status: 'Air Denial',
      japaneseStatus: '制空権喪失 (Air Denial)',
      color: 'text-rose-400 border-rose-500/40 bg-rose-950/30',
      multiplier: 0.8,
    };
  }
}
