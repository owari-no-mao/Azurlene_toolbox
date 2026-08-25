import { StageData } from '../types';

// Azur Lane Experience Table (Level 1 to 125)
// Reference standard Azur Lane EXP curve
export const CUMULATIVE_EXP_TABLE: number[] = [
  0, // Lv 0
  0, // Lv 1
  100, // Lv 2
  300, // Lv 3
  600, // Lv 4
  1000, // Lv 5
  1500, // Lv 6
  2100, // Lv 7
  2800, // Lv 8
  3600, // Lv 9
  4500, // Lv 10
  5500, // Lv 11
  6600, // Lv 12
  7800, // Lv 13
  9100, // Lv 14
  10500, // Lv 15
  12000, // Lv 16
  13600, // Lv 17
  15300, // Lv 18
  17100, // Lv 19
  19000, // Lv 20
  21000, // Lv 21
  23100, // Lv 22
  25300, // Lv 23
  27600, // Lv 24
  30000, // Lv 25
  32500, // Lv 26
  35100, // Lv 27
  37800, // Lv 28
  40600, // Lv 29
  43500, // Lv 30
  46500, // Lv 31
  49600, // Lv 32
  52800, // Lv 33
  56100, // Lv 34
  59500, // Lv 35
  63000, // Lv 36
  66600, // Lv 37
  70300, // Lv 38
  74100, // Lv 39
  78000, // Lv 40
  82000, // Lv 41
  86100, // Lv 42
  90300, // Lv 43
  94600, // Lv 44
  99000, // Lv 45
  103500, // Lv 46
  108100, // Lv 47
  112800, // Lv 48
  117600, // Lv 49
  122500, // Lv 50
  127600, // Lv 51
  132800, // Lv 52
  138100, // Lv 53
  143500, // Lv 54
  149000, // Lv 55
  154600, // Lv 56
  160300, // Lv 57
  166100, // Lv 58
  172000, // Lv 59
  178000, // Lv 60
  184200, // Lv 61
  190500, // Lv 62
  196900, // Lv 63
  203400, // Lv 64
  210000, // Lv 65
  216800, // Lv 66
  223700, // Lv 67
  230700, // Lv 68
  237800, // Lv 69
  245100, // Lv 70
  253600, // Lv 71
  263400, // Lv 72
  274500, // Lv 73
  286900, // Lv 74
  300600, // Lv 75
  315600, // Lv 76
  331900, // Lv 77
  349500, // Lv 78
  368400, // Lv 79
  388600, // Lv 80
  411100, // Lv 81
  435900, // Lv 82
  463000, // Lv 83
  492400, // Lv 84
  524100, // Lv 85
  558100, // Lv 86
  594400, // Lv 87
  633000, // Lv 88
  673900, // Lv 89
  717100, // Lv 90
  763700, // Lv 91
  813700, // Lv 92
  867100, // Lv 93
  923900, // Lv 94
  984100, // Lv 95
  1047700, // Lv 96
  1114700, // Lv 97
  1185100, // Lv 98
  1258900, // Lv 99
  1336100, // Lv 100
  1436100, // Lv 101
  1546100, // Lv 102
  1666100, // Lv 103
  1796100, // Lv 104
  1936100, // Lv 105 (Uncap 1)
  2096100, // Lv 106
  2276100, // Lv 107
  2476100, // Lv 108
  2696100, // Lv 109
  2936100, // Lv 110 (Uncap 2)
  3206100, // Lv 111
  3506100, // Lv 112
  3836100, // Lv 113
  4196100, // Lv 114
  4586100, // Lv 115 (Uncap 3)
  5016100, // Lv 116
  5486100, // Lv 117
  5996100, // Lv 118
  6546100, // Lv 119
  7136100, // Lv 120 (Uncap 4 - Max Level before Mental Unit II)
  7886100, // Lv 121
  8736100, // Lv 122
  9686100, // Lv 123
  10736100, // Lv 124
  11886100, // Lv 125 (Max Level)
];

// Cognitive Awakening uncap costs
export interface CognitiveCost {
  targetLevel: number;
  fromLevel: number;
  toLevel: number;
  mentalUnit1: number;
  mentalUnit2: number;
  coins: number;
}

export const COGNITIVE_AWAKENING_COSTS: CognitiveCost[] = [
  { targetLevel: 105, fromLevel: 100, toLevel: 105, mentalUnit1: 500, mentalUnit2: 0, coins: 2500 },
  { targetLevel: 110, fromLevel: 105, toLevel: 110, mentalUnit1: 600, mentalUnit2: 0, coins: 3000 },
  { targetLevel: 115, fromLevel: 110, toLevel: 115, mentalUnit1: 800, mentalUnit2: 0, coins: 4000 },
  { targetLevel: 120, fromLevel: 115, toLevel: 120, mentalUnit1: 1100, mentalUnit2: 0, coins: 5500 },
  { targetLevel: 125, fromLevel: 120, toLevel: 125, mentalUnit1: 0, mentalUnit2: 2500, coins: 15000 },
];

export const PR_RESEARCH_EXP = {
  phase1: 1000000,
  phase2: 2000000,
  drPhase1: 1200000,
  drPhase2: 2400000,
};

/**
 * Returns the EXP needed to advance from level to level + 1
 */
export function getExpForNextLevel(level: number): number {
  const lvl = Math.max(1, Math.min(124, level));
  return CUMULATIVE_EXP_TABLE[lvl + 1] - CUMULATIVE_EXP_TABLE[lvl];
}

/**
 * Calculates EXP between two levels
 */
export function calculateExpBetweenLevels(fromLevel: number, toLevel: number): number {
  const from = Math.max(1, Math.min(125, fromLevel));
  const to = Math.max(from, Math.min(125, toLevel));
  return Math.max(0, CUMULATIVE_EXP_TABLE[to] - CUMULATIVE_EXP_TABLE[from]);
}

/**
 * Returns comprehensive EXP progress information for a ship
 */
export function getExpProgress(level: number, currentExpInLevel: number = 0) {
  const safeLevel = Math.max(1, Math.min(125, level));
  const maxExpInCurrentLevel = safeLevel >= 125 ? 0 : getExpForNextLevel(safeLevel);
  const clampedCurrentExp = safeLevel >= 125 ? 0 : Math.max(0, Math.min(maxExpInCurrentLevel, currentExpInLevel));
  const percent = maxExpInCurrentLevel > 0 ? Math.round((clampedCurrentExp / maxExpInCurrentLevel) * 100) : 100;
  
  const remainingToNext = safeLevel >= 125 ? 0 : Math.max(0, maxExpInCurrentLevel - clampedCurrentExp);
  
  const totalCurrentCumulative = CUMULATIVE_EXP_TABLE[safeLevel] + clampedCurrentExp;
  const totalTo120 = Math.max(0, CUMULATIVE_EXP_TABLE[120] - totalCurrentCumulative);
  const totalTo125 = Math.max(0, CUMULATIVE_EXP_TABLE[125] - totalCurrentCumulative);

  return {
    currentLevel: safeLevel,
    currentExp: clampedCurrentExp,
    maxExpInLevel: maxExpInCurrentLevel,
    percent,
    remainingToNext,
    totalCurrentCumulative,
    totalTo120,
    totalTo125,
  };
}

// Skill EXP Table: cumulative EXP needed to reach each skill level (1 to 10)
export const SKILL_CUMULATIVE_EXP: number[] = [
  0, // Lv 0
  0, // Lv 1
  100, // Lv 2 (100)
  300, // Lv 3 (+200)
  700, // Lv 4 (+400)
  1500, // Lv 5 (+800)
  2900, // Lv 6 (+1400)
  5100, // Lv 7 (+2200)
  8300, // Lv 8 (+3200)
  12700, // Lv 9 (+4400)
  18500, // Lv 10 (+5800)
];

/**
 * Calculates textbooks and time needed for skill training
 */
export function getSkillTrainingRequirement(currentLevel: number, targetLevel: number = 10): {
  expNeeded: number;
  t3BooksSameColor: number; // T3 same color gives 1200 EXP (8 hours)
  t3BooksDiffColor: number; // T3 diff color gives 800 EXP (8 hours)
  t2BooksSameColor: number; // T2 gives 450 EXP
  hoursNeeded: number;
} {
  const from = Math.max(1, Math.min(10, currentLevel));
  const to = Math.max(from, Math.min(10, targetLevel));
  const expNeeded = Math.max(0, SKILL_CUMULATIVE_EXP[to] - SKILL_CUMULATIVE_EXP[from]);

  const t3BooksSameColor = Math.ceil(expNeeded / 1200);
  const t3BooksDiffColor = Math.ceil(expNeeded / 800);
  const t2BooksSameColor = Math.ceil(expNeeded / 450);
  const hoursNeeded = t3BooksSameColor * 8;

  return {
    expNeeded,
    t3BooksSameColor,
    t3BooksDiffColor,
    t2BooksSameColor,
    hoursNeeded,
  };
}

/**
 * Calculates detailed stage farming requirement
 */
export function calculateStageRunsNeeded(
  neededExp: number,
  stage: StageData,
  isFlagship: boolean = false,
  isMvp: boolean = false,
  isMoraleBuff: boolean = true,
  hasExpSkill: boolean = false
): {
  expPerBattle: number;
  expPerRun: number;
  battlesNeeded: number;
  runsNeeded: number;
  oilNeeded: number;
} {
  if (neededExp <= 0) {
    return {
      expPerBattle: 0,
      expPerRun: 0,
      battlesNeeded: 0,
      runsNeeded: 0,
      oilNeeded: 0,
    };
  }

  let multiplier = 1.0;
  if (isFlagship) multiplier *= 1.5;
  if (isMvp) multiplier *= 2.0;
  if (isMoraleBuff) multiplier *= 1.2;
  if (hasExpSkill) multiplier *= 1.15;

  const mobExpPerBattle = Math.round(stage.baseExp * multiplier);
  const bossExpPerBattle = Math.round(stage.baseExp * 1.5 * multiplier);

  const expPerRun = mobExpPerBattle * stage.mobBattles + bossExpPerBattle;
  const runsNeeded = Math.ceil(neededExp / expPerRun);
  const battlesNeeded = runsNeeded * (stage.mobBattles + 1);

  // Oil cost per run based on oil caps
  const oilPerRun = stage.oilCapMob * stage.mobBattles + stage.oilCapBoss;
  const oilNeeded = runsNeeded * oilPerRun;

  return {
    expPerBattle: mobExpPerBattle,
    expPerRun,
    battlesNeeded,
    runsNeeded,
    oilNeeded,
  };
}
