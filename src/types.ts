export type HullType =
  | 'DD' // 駆逐艦
  | 'DDG' // ミサイル駆逐艦
  | 'CL' // 軽巡洋艦
  | 'CA' // 重巡洋艦
  | 'CB' // 超巡洋艦
  | 'BB' // 戦艦
  | 'BC' // 巡洋戦艦
  | 'BBV' // 航空戦艦
  | 'CV' // 航空母艦
  | 'CVL' // 軽空母
  | 'SS' // 潜水艦
  | 'SSV' // 潜水空母
  | 'AR' // 工作艦
  | 'BM' // 砲艦
  | 'IX'; // 風帆 / その他

export type Faction =
  | 'Eagle Union' // ユニオン
  | 'Royal Navy' // ロイヤル
  | 'Sakura Empire' // 重桜
  | 'Iron Blood' // 鉄血
  | 'Dragon Empery' // 東煌
  | 'Northern Parliament' // 北方連合
  | 'Iris Libre' // アイリス
  | 'Vichya Dominion' // ヴィシア
  | 'Sardegna Empire' // サディア
  | 'Tempesta' // テンペスタ
  | 'META' // META
  | 'Collab'; // コラボ / その他

export type Rarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR' | 'PR' | 'DR';

export type PositionType = 'main' | 'vanguard' | 'sub';

export type EquipSlotCategory =
  | 'bb_main_gun'
  | 'ca_cb_main_gun'
  | 'cl_main_gun'
  | 'dd_main_gun'
  | 'sub_gun'
  | 'torpedo'
  | 'sub_torpedo'
  | 'fighter'
  | 'dive_bomber'
  | 'torp_bomber'
  | 'seaplane'
  | 'missile'
  | 'aa_gun'
  | 'auxiliary'
  | 'asw'
  | 'all_planes'
  | 'heavy_aux'
  | 'cargo';

export interface ShipStats {
  hp: number; // 耐久
  fp: number; // 火力
  trp: number; // 雷装
  aa: number; // 対空
  avi: number; // 航空
  rld: number; // 装填
  eva: number; // 回避
  spd: number; // 速力
  acc: number; // 命中
  lk: number; // 幸運
  asw: number; // 対潜
  cost: number; // 消費燃料
}

export interface EquipSlotConfig {
  id: number;
  name: string;
  allowedCategories: EquipSlotCategory[];
  baseEfficiency: number; // 補正率 (e.g. 1.35 = 135%)
  maxCount?: number; // 搭載機数 (空母用: 2 or 3 or 4)
}

export interface Equipment {
  id: string;
  name: string;
  japaneseName: string;
  category: EquipSlotCategory;
  rarity: Rarity;
  tier: number; // T1, T2, T3
  iconUrl?: string;
  description: string;
  stats: Partial<ShipStats>;
  armorModifiers?: {
    light: number;
    medium: number;
    heavy: number;
  };
  specialEffect?: string;
  airPower?: number; // 航空機用制空値係数
  optimalFor?: string[];
}

export interface EquippedItem {
  equipmentId: string;
  enhancementLevel: number; // 0 to 13 (+0 ~ +13)
}

export type ShipTier = 'EX' | 'SS' | 'S' | 'A' | 'B';

export type ArmorType = 'Light' | 'Medium' | 'Heavy'; // 軽装甲 / 中装甲 / 重装甲

export type StatRating = 'EX' | 'SS' | 'S' | 'A' | 'B' | 'C' | 'D' | 'E';

export interface StatRatings {
  hp: StatRating;
  fp: StatRating;
  trp: StatRating;
  aa: StatRating;
  avi: StatRating;
  rld: StatRating;
  eva: StatRating;
  asw?: StatRating;
}

export interface GrowthTendency {
  ratings: StatRatings;
  growthProfile: string; // 成長タイプ (e.g. '戦艦型（高火力・大口径砲弾補正・後半高成長）', '空母型（航空特化・高装填・高制空値）')
  keyStatPriorities: string[]; // 優先強化ステータス (例: ['火力', '命中', '主砲補正'])
  awakeningBonus?: string; // 認識覚醒(Lv120/125)ボーナス恩恵
}

export interface RecommendedEquipSlot {
  slotIndex: number;
  slotName: string;
  bestInSlot: Array<{
    name: string;
    rarity: Rarity;
    reason: string;
  }>;
  alternatives?: Array<{
    name: string;
    rarity: Rarity;
    reason: string;
  }>;
}

export interface ShipSynergyInfo {
  title: string;
  desc: string;
  recommendedPartners?: string[];
}

export interface ShipSkillInfo {
  id: string;
  name?: string;
  description: string;
  type: 'offense' | 'defense' | 'support' | 'barrage';
  maxLevel?: number; // default 10
}

export interface ShipBaseData {
  id: string;
  name: string;
  japaneseName: string;
  hullType: HullType;
  faction: Faction;
  rarity: Rarity;
  armorType?: ArmorType; // 装甲種別 (軽装甲 / 中装甲 / 重装甲)
  tier: ShipTier; // 強さTier (EX, SS, S, A)
  tierDescription?: string; // Tier評価・採用理由
  position: PositionType;
  avatarUrl: string;
  voiceActor?: string; // 担当声優 (CV)
  illustrator?: string; // イラストレーター
  statsAt125: ShipStats;
  growthTendency?: GrowthTendency; // ステータス成長傾向
  recommendedEquipments?: RecommendedEquipSlot[]; // おすすめ装備相性
  synergies?: ShipSynergyInfo[]; // 相性シナジー・編成相性
  breakthroughBonuses?: string[]; // 限界突破/強化レベル特典
  slots: EquipSlotConfig[];
  hasRetrofit?: boolean;
  retrofitStatsBonus?: Partial<ShipStats>;
  retrofitSlotBonus?: { slotIndex: number; efficiencyAdd: number };
  skillsSummary: string[];
  skills?: ShipSkillInfo[];
  tags: string[];
  expBonusType?: 'cv_cvl' | 'cl_ca_dd' | 'all_vanguard';
  historicalClass?: string; // 史実艦級 (例: 大和型航空母艦 / アイオワ級戦艦)
  historicalYear?: string; // 史実就役・進水年
  historicalDisplacement?: string; // 基準・満載排水量
  historicalSummary?: string; // 史実での戦歴・特徴
  historicalPhotoCredit?: string; // 史実写真・出典情報
}

export type AffectionLevel = 'normal' | 'love' | 'oath' | 'oath200';

export interface ShipInstance {
  instanceId: string;
  shipId: string;
  level: number; // 1 ~ 125
  currentExp?: number; // 0 to next level required exp
  affection: AffectionLevel; // normal (100%), love (103%), oath (106%), oath200 (109%)
  isRetrofit: boolean;
  skillLevels?: number[]; // [skill1Lv, skill2Lv, skill3Lv] (1 ~ 10)
  strengthenLevel?: number; // 1 ~ 30 for PR/DR ships
  fateSimLevel?: number; // 0 ~ 5 for PR/DR ships (竜骨編纂)
  equipment: (EquippedItem | null)[];
}

export interface FleetSlot {
  slotIndex: number; // 0, 1, 2 for Main (0: Flagship, 1: Top, 2: Bottom), Vanguard (0: Lead, 1: Center, 2: Rear), Sub (0: Flagship, 1: Wing1, 2: Wing2)
  ship: ShipInstance | null;
}

export interface Fleet {
  id: string;
  name: string;
  type: 'surface' | 'submarine';
  mainFleet: (ShipInstance | null)[]; // length 3: [flagship, top, bottom]
  vanguardFleet: (ShipInstance | null)[]; // length 3: [lead/tank, center, rear]
  subFleet: (ShipInstance | null)[]; // length 3: [flagship, wing1, wing2]
}

export interface StageData {
  id: string;
  chapter: number;
  stageName: string;
  displayName: string;
  level: number;
  baseExp: number;
  mobBattles: number;
  oilCapMob: number;
  oilCapBoss: number;
  recommendedAsv: number;
  isNightBattle?: boolean;
  requiresAsw?: boolean;
  airThreatLevel: 'low' | 'medium' | 'high' | 'extreme';
  notes: string;
}

export interface FleetCalculatedStats {
  totalHp: number;
  totalFp: number;
  totalTrp: number;
  totalAa: number;
  totalAvi: number;
  totalRld: number;
  totalAsw: number;
  fleetSpeed: number;
  airSuperiorityValue: number; // 制空値 (ASV)
  oilCostPerBattle: number;
  oilCostFullClear: number;
  mainOilCost: number;
  vanguardOilCost: number;
  subOilCost: number;
  shipCount: number;
}

export interface PRProject {
  id: string;
  name: string;
  japaneseName: string;
  series: number; // 1 to 7
  rarity: 'PR' | 'DR';
  targetFaction: Faction[];
  targetPositions: PositionType[];
  phase1Exp: number; // 1,000,000 or 1,200,000
  phase2Exp: number; // 2,000,000 or 2,400,000
  avatarUrl: string;
}

export interface PresetGearTemplate {
  name: string;
  description: string;
  targetHullTypes: HullType[];
  gearIds: string[];
}

export interface SuggestedShipSlot {
  slot: 'flagship' | 'mainTop' | 'mainBottom' | 'vanguardLead' | 'vanguardCenter' | 'vanguardRear' | 'subFlagship' | 'subWing1' | 'subWing2';
  positionLabel: string; // e.g. "主力旗艦", "前衛先頭(タンク)"
  shipId: string;
  shipName: string;
  japaneseName?: string;
  role: string;
  reason: string;
  recommendedGears?: string[];
}

export interface SuggestedFleetResponse {
  fleetName: string;
  tacticalConcept: string;
  focusMode: 'mob' | 'boss' | 'antiAir' | 'nightAsw' | 'lowCost';
  mainFleet: SuggestedShipSlot[];
  vanguardFleet: SuggestedShipSlot[];
  subFleet?: SuggestedShipSlot[];
  generalAdvice: string;
  keySynergies: string[];
  stageMatchScore: number;
  isMock?: boolean;
}

