import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient AI generator that tries primary model, fallback model, and returns null on failure
async function generateResilientText(
  ai: GoogleGenAI,
  contents: string,
  config?: any
): Promise<string | null> {
  const models = ["gemini-3.7-flash", "gemini-2.5-flash"];
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
      if (response && response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`Gemini (${model}) request warning:`, err?.message || err);
      // If error was due to tool conflict with json mode, retry without tools
      if (config?.tools && config?.responseMimeType === "application/json") {
        try {
          const strippedConfig = { ...config };
          delete strippedConfig.tools;
          const retryResp = await ai.models.generateContent({
            model,
            contents,
            config: strippedConfig,
          });
          if (retryResp && retryResp.text) {
            return retryResp.text;
          }
        } catch (innerErr) {
          console.warn(`Gemini (${model}) retry warning:`, innerErr);
        }
      }
    }
  }
  return null;
}

// Built-in tactical advice generator
function getLocalAdvisorAnalysis(stageName: string): string {
  return `【AI戦術アドバイス（戦術分析）】
■ 艦隊構成診断:
・主力艦隊と前衛艦隊の役割分担（タンク役・バッファー・アタッカー・回復役）を意識したバランス配置が重要です。
・第13章・第15章などの航空優勢海域では空母・軽空母の戦闘機数および前衛の対空レーダー装備が攻略の鍵です。
・第14章などの夜戦海域では駆逐艦・軽巡の対潜兵装（ヘッジホッグ・改良型爆雷投射機・ソナー）と照明弾が必須です。
・目標海域: ${stageName || "一般海域"}

■ 推奨事項:
1. 先頭（メインタンク枠）に高耐久または高回避の重巡・超巡（エーギル、ブレマートン、アンカレッジ等）を配置。
2. 旗艦には弾幕スキル持ち戦艦（ニュージャージー、武蔵等）または中央配置で効果の高い空母を配置。
3. 装備強化値（+10〜+13）を主力アタッカーの主砲・艦載機に優先配分。`;
}

// Built-in stage-tailored optimal fleet generator
function getFallbackFleetSuggestion(stageName: string, stageObj: any, focusMode: string) {
  const isCh15 = stageName.includes("15") || stageObj?.chapter === 15 || stageObj?.airThreatLevel === "extreme";
  const isCh14 = stageName.includes("14") || stageObj?.chapter === 14 || stageObj?.isNightBattle || stageObj?.requiresAsw;

  if (isCh15) {
    return {
      fleetName: `【第15章対空決戦】${stageName} 特化編成`,
      tacticalConcept: "圧倒的制空値と煙幕・連続迎撃で敵航空機ラッシュを無効化する最高峰防空編成",
      focusMode: focusMode,
      mainFleet: [
        {
          slot: "flagship",
          positionLabel: "主力旗艦",
          shipId: "musashi",
          shipName: "武蔵 (Musashi)",
          role: "旗艦弾幕・超高火力防壁",
          reason: "中央配置で絶大な重装甲弾幕を展開し、主力を敵砲火から守る守護神。",
          recommendedGears: ["460mm三連装砲", "155mm三連装砲改", "試製152mm対空砲", "SHS", "一式徹甲弾"],
        },
        {
          slot: "mainTop",
          positionLabel: "主力僚艦1",
          shipId: "shinano",
          shipName: "信濃 (Shinano)",
          role: "制空権確保・重桜航空バフ",
          reason: "高制空値と強力な流星収束雷撃。重桜艦船の火力・回避・対空を底上げ。",
          recommendedGears: ["試製天雷", "天山改/流星", "試製流星", "油圧カタパルト+13", "ホーミングビーコン"],
        },
        {
          slot: "mainBottom",
          positionLabel: "主力僚艦2",
          shipId: "unicorn_retro",
          shipName: "ユニコーン改 (Unicorn Retrofit)",
          role: "開幕航空・全体継続回復・防空",
          reason: "開幕即時装填による先制航空攻撃と、前衛および全艦のHP定期回復で道中生存率100%を維持。",
          recommendedGears: ["フライングパンケーキ", "スピアフィッシュ", "対空レーダー", "油圧カタパルト"],
        },
      ],
      vanguardFleet: [
        {
          slot: "vanguardLead",
          positionLabel: "前衛先頭 (メインタンク)",
          shipId: "aegir",
          shipName: "エーギル (Ägir)",
          role: "超耐久・敵減速デバフ",
          reason: "全艦屈指の耐久値と魚雷接触時の強力な減速フィールドで主力攻撃の命中率を極大化。",
          recommendedGears: ["試製三連装305mmSKC71砲", "四連装磁気魚雷", "57mm連装高角砲L/60", "VH装甲鋼板", "高性能舵機"],
        },
        {
          slot: "vanguardCenter",
          positionLabel: "前衛中央 (防空バッファー)",
          shipId: "san_diego_retro",
          shipName: "サンディエゴ改 (San Diego Retrofit)",
          role: "対空迎撃の要・対空バフ",
          reason: "対空値トップクラス。スキルによる全艦隊対空強化と無数の対空弾幕で敵艦載機を即時撃墜。",
          recommendedGears: ["138.6mm単装砲Mle1929", "533mm五連装磁気魚雷", "試製六連装ボフォース対空砲", "高性能対空レーダー", "高性能対空レーダー"],
        },
        {
          slot: "vanguardRear",
          positionLabel: "前衛最後尾 (サブアタッカー)",
          shipId: "plymouth",
          shipName: "プリマス (Plymouth)",
          role: "軽巡最高峰砲撃・戦艦バフ",
          reason: "圧倒的な主砲3枠手数の砲撃ダメージに加え、敵への戦艦被ダメージ増加デバフを付与。",
          recommendedGears: ["試製四連装152mm主砲", "57mm連装高角砲", "高性能舵機", "ビーバーズエムブレム"],
        },
      ],
      subFleet: [
        {
          slot: "subFlagship",
          positionLabel: "潜水旗艦",
          shipId: "u556_meta",
          shipName: "U-556(META)",
          role: "先制雷撃・支援砲撃",
          reason: "潜航力が高く、狩猟範囲内の敵艦隊へ痛烈な先制魚雷攻撃を浴びせる。",
          recommendedGears: ["潜水艦用Mark20S魚雷", "改良型耐圧殻", "九三式酸素魚雷"],
        },
      ],
      generalAdvice: `【第15章 攻略指南】
1. 制空権を「制空確保」にするため、主力に戦闘機数の多い空母（信濃・白龍・ユニコーン改）を配備。
2. 前衛中央にサンディエゴ改またはシラを配置し、高性能対空レーダーを2個積んで防空サークルを最大化してください。
3. エーギルを先頭に置くことで敵の激しい自爆ボート・主力砲撃の直撃を耐え抜きます。`,
      keySynergies: [
        "信濃の重桜バフ × 武蔵の規格外弾幕でボス瞬殺",
        "サンディエゴ改の防空サークルで15章の熾烈な航空攻撃を完封",
        "エーギルの減速デバフで空母の収束雷撃命中率を100%近くまで引き上げ",
      ],
      stageMatchScore: 98,
      isMock: true,
    };
  }

  if (isCh14) {
    return {
      fleetName: `【第14章夜戦・対潜撃滅】${stageName} 最適編成`,
      tacticalConcept: "夜戦隠蔽度の維持とヘッジホッグ対潜爆雷で潜水艦・量産艦を迅速排除する戦術編成",
      focusMode: focusMode,
      mainFleet: [
        {
          slot: "flagship",
          positionLabel: "主力旗艦",
          shipId: "new_jersey",
          shipName: "ニュージャージー (New Jersey)",
          role: "高精度砲撃・広域支援弾幕",
          reason: "高い運と命中率で夜戦下の敵を長距離から一撃粉砕。他艦隊支援弾幕も強力。",
          recommendedGears: ["406mm三連装砲Mk7", "試製152mm三連装砲", "試製対空砲", "SHS", "一式徹甲弾"],
        },
        {
          slot: "mainTop",
          positionLabel: "主力僚艦1",
          shipId: "musashi",
          shipName: "武蔵 (Musashi)",
          role: "超重装甲・身代わり防御",
          reason: "味方主力への砲撃を引き受けつつ、圧倒的破壊力の特殊弾幕で大型艦を即座に沈める。",
          recommendedGears: ["460mm三連装砲", "試製155mm三連装砲改", "対空砲", "VH装甲鋼板", "一式徹甲弾"],
        },
        {
          slot: "mainBottom",
          positionLabel: "主力僚艦2",
          shipId: "unicorn_retro",
          shipName: "ユニコーン改 (Unicorn Retrofit)",
          role: "開幕回復・前衛生存維持",
          reason: "14章の激しい夜戦連戦で削られがちな前衛艦隊のHPを開幕から全快近くまでリカバリー。",
          recommendedGears: ["試製天雷", "ワイヴァーン", "対空砲", "油圧カタパルト", "ホーミングビーコン"],
        },
      ],
      vanguardFleet: [
        {
          slot: "vanguardLead",
          positionLabel: "前衛先頭 (タンク)",
          shipId: "anchorage",
          shipName: "アンカレッジ (Anchorage)",
          role: "煙幕シールド・無敵回避",
          reason: "魚雷発射時に展開する煙幕と無敵バリアで、夜戦の集中砲火を完全にシャットアウト。",
          recommendedGears: ["試製203mmSKC三連装砲", "四連装磁気魚雷", "対空砲", "高性能舵機", "改良型ビーコン/修理装置"],
        },
        {
          slot: "vanguardCenter",
          positionLabel: "前衛中央 (対潜・照明)",
          shipId: "shimakaze",
          shipName: "島風 (Shimakaze)",
          role: "超雷撃DPS・高速対潜",
          reason: "高い速力と爆発的雷撃火力。ヘッジホッグを装備させることで出現直後の敵潜水艦を瞬殺。",
          recommendedGears: ["114mm連装両用砲MarkIV", "610mm五連装魚雷", "対空砲", "ヘッジホッグ", "九三式酸素魚雷"],
        },
        {
          slot: "vanguardRear",
          positionLabel: "前衛最後尾 (夜戦支援)",
          shipId: "laffey_retro",
          shipName: "ラフィーII (Laffey II)",
          role: "高対空・高耐久駆逐・対潜",
          reason: "駆逐艦離れした耐久値と驚異的な対空迎撃力。照明弾または対潜ソナーで夜戦視界を確保。",
          recommendedGears: ["138.6mm単装砲", "磁気魚雷", "57mm高角砲", "改良型爆雷投射機", "照明弾"],
        },
      ],
      generalAdvice: `【第14章 夜戦・対潜攻略ポイント】
1. 前衛駆逐艦に「ヘッジホッグ」と「改良型爆雷投射機」を必ず持たせてください。潜水艦を放置すると主力が即沈します。
2. 設備枠に「照明弾」を1つ装備して敵の夜戦隠蔽を解除し、命中率とクリティカル率を向上させましょう。
3. アンカレッジの煙幕スキルで敵のサーチライト照射による集中攻撃を防ぎます。`,
      keySynergies: [
        "アンカレッジの煙幕 × 島風の超速魚雷で安全圏から先制殲滅",
        "ヘッジホッグ装備の駆逐2隻体制で潜水艦事故を完全防止",
        "ユニコーン改の開幕回復で6連戦を常時HP80%以上で維持",
      ],
      stageMatchScore: 97,
      isMock: true,
    };
  }

  // General / 12-4 / Event standard optimal recommendation
  return {
    fleetName: `【${stageName}】最適周回・決戦万能編成`,
    tacticalConcept: `${stageName}の海域特性と燃費効率に最適化された、高安定・高火力シナジー編成`,
    focusMode: focusMode,
    mainFleet: [
      {
        slot: "flagship",
        positionLabel: "主力旗艦",
        shipId: "musashi",
        shipName: "武蔵 (Musashi)",
        role: "超高火力砲撃・旗艦弾幕",
        reason: "全海域で通用する圧倒的な単体火力と広範囲特殊弾幕。道中の大型艦も一撃で処理。",
        recommendedGears: ["460mm三連装砲", "試製155mm三連装砲改", "試製対空砲", "SHS", "一式徹甲弾"],
      },
      {
        slot: "mainTop",
        positionLabel: "主力僚艦1",
        shipId: "shinano",
        shipName: "信濃 (Shinano)",
        role: "航空火力・重桜バフ",
        reason: "高い航空ステータスと制空値。武蔵との陣営相乗効果で艦隊全体の火力を劇的に引き上げ。",
        recommendedGears: ["試製天雷", "流星", "ワイヴァーン", "油圧カタパルト+13", "ホーミングビーコン"],
      },
      {
        slot: "mainBottom",
        positionLabel: "主力僚艦2",
        shipId: "unicorn_retro",
        shipName: "ユニコーン改 (Unicorn Retrofit)",
        role: "全体即時回復・航空支援",
        reason: "戦闘開始と同時に前衛と主力を回復し、事故被撃沈をゼロに抑える周回必須の軽空母。",
        recommendedGears: ["フライングパンケーキ", "ワイヴァーン", "対空砲", "油圧カタパルト", "ホーミングビーコン"],
      },
    ],
    vanguardFleet: [
      {
        slot: "vanguardLead",
        positionLabel: "前衛先頭 (タンク)",
        shipId: "aegir",
        shipName: "エーギル (Ägir)",
        role: "鉄壁タンク・減速サポート",
        reason: "最高クラスの耐久力で先頭被弾を完全に受け止め、主力の集中攻撃チャンスを創出。",
        recommendedGears: ["試製305mm主砲", "四連装磁気魚雷", "57mm高角砲", "VH装甲鋼板", "高性能舵機"],
      },
      {
        slot: "vanguardCenter",
        positionLabel: "前衛中央 (対空・手数)",
        shipId: "san_diego_retro",
        shipName: "サンディエゴ改 (San Diego Retrofit)",
        role: "対空迎撃・弾幕アタッカー",
        reason: "高い対空性能と弾幕で、12章〜13章の敵航空機を完璧にシャットアウト。",
        recommendedGears: ["138.6mm単装砲", "五連装磁気魚雷", "六連装ボフォース対空砲", "対空レーダー", "高性能舵機"],
      },
      {
        slot: "vanguardRear",
        positionLabel: "前衛最後尾 (ダメージディーラー)",
        shipId: "plymouth",
        shipName: "プリマス (Plymouth)",
        role: "主砲3枠・戦艦与ダメ増バフ",
        reason: "軽巡トップの砲撃火力に加え、旗艦武蔵の砲撃ダメージをさらに底上げする万能アタッカー。",
        recommendedGears: ["試製四連装152mm主砲", "57mm連装高角砲", "高性能舵機", "ビーバーズエムブレム"],
      },
    ],
    generalAdvice: `【${stageName} 周回・攻略アドバイス】
1. 燃料上限（Oil Cap）が適用される海域のため、Tier SS〜Sの強力な艦船をフルに投入して最速タイムで周回するのが最も時間効率・安全性ともに優れています。
2. 旗艦に武蔵を置くことで、中央からの高威力弾幕が画面全体をカバーし、敵の量産艦・エリート艦を即座に殲滅できます。
3. ユニコーン改の開幕航空攻撃で前衛が常時高ヘルスを維持できるため、安全海域化後も完全オート放置周回が可能です。`,
    keySynergies: [
      "武蔵 × 信濃の重桜シナジーで火力・装填・回避を大幅向上",
      "プリマスの旗艦バフ × 武蔵の主砲連射でボスを数秒で撃破",
      "エーギル＋サンディエゴ改で前衛の耐久力と対空防壁が鉄壁",
    ],
    stageMatchScore: 99,
    isMock: true,
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route for AI Fleet Tactical Advisor
  app.post("/api/gemini/advisor", async (req, res) => {
    try {
      const { fleet, fleetData, targetStage, customPrompt, inquiry } = req.body;
      const actualFleet = fleet || fleetData;
      const actualInquiry = customPrompt || inquiry;
      const stageName = typeof targetStage === 'object' ? (targetStage.displayName || targetStage.name) : targetStage;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        const fallback = getLocalAdvisorAnalysis(stageName);
        return res.status(200).json({
          success: true,
          isMock: true,
          analysis: fallback,
          advice: fallback,
        });
      }

      const ai = getAiClient();
      const prompt = `あなたは「アズールレーン（Azur Lane）」の熟練指揮官・攻略エキスパートです。
プレイヤーが編成した艦隊と装備、目標海域についてのデータを分析し、専門的で分かりやすく実戦的なアドバイスを提供してください。

【プレイヤーの艦隊データ】
${JSON.stringify(actualFleet, null, 2)}

【目標海域/目的】
${stageName || "汎用攻略・周回"}

【プレイヤーからの個別相談・疑問】
${actualInquiry || "総合的な艦隊診断、装備の最適化、相乗効果（シナジー）の改善点、および海域適性をお願いします。"}

以下の構成で、親切かつ的確な日本語で回答してください：
1. 💡 艦隊の強みとシナジー分析（陣営バフ、弾幕配置、空母連携など）
2. ⚠️ 改善・注意すべきポイント（対空値・制空値、生存力、対潜、装填速度/攻撃タイミングのズレなど）
3. 🛠️ 推奨装備の最適化（主砲・艦載機・設備の組み合わせと強化優先度）
4. 🗺️ 目標海域（${stageName || "汎用"}）での立ち回りアドバイス`;

      const generatedText = await generateResilientText(ai, prompt);

      if (!generatedText) {
        // Fallback gracefully on temporary AI capacity limit
        const fallback = getLocalAdvisorAnalysis(stageName);
        return res.status(200).json({
          success: true,
          isMock: true,
          analysis: fallback,
          advice: fallback,
        });
      }

      return res.json({
        success: true,
        analysis: generatedText,
        advice: generatedText,
      });
    } catch (error: any) {
      console.error("Gemini advisor error:", error);
      const stageName = typeof req.body?.targetStage === 'object' 
        ? (req.body.targetStage.displayName || req.body.targetStage.name) 
        : req.body?.targetStage;
      const fallback = getLocalAdvisorAnalysis(stageName);
      return res.status(200).json({
        success: true,
        isMock: true,
        analysis: fallback,
        advice: fallback,
      });
    }
  });

  // API Route for AI Automatic Optimal Fleet Suggestion
  app.post("/api/gemini/suggest-fleet", async (req, res) => {
    try {
      const {
        targetStage,
        focusMode = "boss",
        availableShips = [],
        ownedShipIds = [],
        customRequirement = "",
      } = req.body;

      const stageName = typeof targetStage === "object" ? (targetStage.displayName || targetStage.stageName || "12-4") : (targetStage || "12-4");
      const stageObj = typeof targetStage === "object" ? targetStage : { displayName: stageName, level: 110, recommendedAsv: 2000, airThreatLevel: "medium" };
      const apiKey = process.env.GEMINI_API_KEY;

      // Filter available ships list if ownedShipIds is provided and not empty
      let candidateShips = availableShips;
      if (Array.isArray(ownedShipIds) && ownedShipIds.length > 0) {
        const filtered = availableShips.filter((s: any) => ownedShipIds.includes(s.id));
        if (filtered.length >= 6) {
          candidateShips = filtered;
        }
      }

      // Focus Mode Labels in Japanese
      const focusModeNames: Record<string, string> = {
        mob: "道中連戦周回・生存安定重視 (Mob Fleet)",
        boss: "ボス速攻撃破・高火力決戦 (Boss Fleet)",
        antiAir: "対空砲火・制空権確保特化 (Air Superiority)",
        nightAsw: "14章夜戦・対潜哨戒特化 (Night & ASW)",
        lowCost: "低燃費・高コスパ周回育成 (Low Oil Cost)",
      };

      if (!apiKey) {
        const fallbackResult = getFallbackFleetSuggestion(stageName, stageObj, focusMode);
        return res.json({
          success: true,
          ...fallbackResult,
        });
      }

      // Compact candidate representation for prompt token efficiency
      const shipsCatalog = candidateShips.slice(0, 60).map((s: any) => ({
        id: s.id,
        name: s.japaneseName || s.name,
        type: s.hullType,
        faction: s.faction,
        rarity: s.rarity,
        tier: s.tier,
      }));

      const ai = getAiClient();
      const prompt = `あなたは「アズールレーン（Azur Lane）」のトップエキスパート指揮官です。
以下のステージ攻略・周回目的および利用可能な艦船リストに基づいて、
最も勝率が高く、シナジーに優れ、安定した【最適艦隊編成（主力3隻＋前衛3隻＋潜水艦推奨）】を自動設計・提案してください。

【対象海域・ステージ情報】
- ステージ名: ${stageName}
- 推奨レベル: ${stageObj.level || "110-125"}
- 推奨制空値(ASV): ${stageObj.recommendedAsv || 0}
- 夜戦仕様: ${stageObj.isNightBattle ? "あり（夜戦・隠蔽度・潜水艦対策必須）" : "なし"}
- 対潜要求: ${stageObj.requiresAsw ? "必須（ヘッジホッグ・爆雷・ソナー必要）" : "任意"}
- 航空脅威レベル: ${stageObj.airThreatLevel || "medium"}
- 海域特記事項: ${stageObj.notes || "特になし"}

【指定された編成方針/目的】
- 方針: ${focusModeNames[focusMode] || focusMode}
${customRequirement ? `- プレイヤーからの特記事項・こだわり: ${customRequirement}` : ""}

【手持ち・候補艦船データ（抜粋）】
${JSON.stringify(shipsCatalog, null, 2)}

【要求事項】
以下のJSONフォーマットで、正確に日本語で出力してください。
各スロットの shipId には、候補艦船データの中から最も適した shipId を厳密に指定してください。
- 主力旗艦 (slot: "flagship"): 画面中央に配置。弾幕スキルが中央で活きる戦艦、または中枢空母。
- 主力僚艦1 (slot: "mainTop"): 空母・戦艦など
- 主力僚艦2 (slot: "mainBottom"): 回復軽空母（ユニコーン改等）や追加アタッカー
- 前衛先頭 (slot: "vanguardLead"): タンク枠。最高耐久の重巡・超巡・高回避艦（エーギル、アンカレッジ、ブレマートン等）
- 前衛中央 (slot: "vanguardCenter"): バフ役・対空役・対潜役（サンディエゴ改、ヘレナ改、シラ、島風等）
- 前衛最後尾 (slot: "vanguardRear"): サブアタッカー・高DPS艦（プリマス、神通改、島風等）

出力フォーマット（必ず有効なJSONのみを出力してください）：
\`\`\`json
{
  "fleetName": "【海域名】◯◯特化艦隊",
  "tacticalConcept": "戦術コンセプトの一文解説",
  "focusMode": "${focusMode}",
  "mainFleet": [
    {
      "slot": "flagship",
      "positionLabel": "主力旗艦",
      "shipId": "艦船のid",
      "shipName": "艦船名(日本語)",
      "role": "役割",
      "reason": "この海域で採用する明確な理由",
      "recommendedGears": ["推奨装備1", "推奨装備2", "推奨設備"]
    },
    {
      "slot": "mainTop",
      "positionLabel": "主力僚艦1",
      "shipId": "艦船のid",
      "shipName": "艦船名",
      "role": "役割",
      "reason": "採用理由",
      "recommendedGears": ["推奨装備1", "推奨装備2"]
    },
    {
      "slot": "mainBottom",
      "positionLabel": "主力僚艦2",
      "shipId": "艦船のid",
      "shipName": "艦船名",
      "role": "役割",
      "reason": "採用理由",
      "recommendedGears": ["推奨装備1", "推奨装備2"]
    }
  ],
  "vanguardFleet": [
    {
      "slot": "vanguardLead",
      "positionLabel": "前衛先頭 (タンク)",
      "shipId": "艦船のid",
      "shipName": "艦船名",
      "role": "役割",
      "reason": "高耐久・生存の採用理由",
      "recommendedGears": ["推奨主砲", "VH装甲鋼板/舵機"]
    },
    {
      "slot": "vanguardCenter",
      "positionLabel": "前衛中央 (サポート/防空/対潜)",
      "shipId": "艦船のid",
      "shipName": "艦船名",
      "role": "役割",
      "reason": "バフや海域ギミック対策の理由",
      "recommendedGears": ["推奨装備", "対空レーダー/ヘッジホッグ"]
    },
    {
      "slot": "vanguardRear",
      "positionLabel": "前衛最後尾 (アタッカー)",
      "shipId": "艦船のid",
      "shipName": "艦船名",
      "role": "役割",
      "reason": "DPS・フィニッシャーとしての採用理由",
      "recommendedGears": ["推奨装備"]
    }
  ],
  "generalAdvice": "海域攻略の手順・注意点・立ち回りの詳細アドバイス（Markdown形式）",
  "keySynergies": [
    "シナジーポイント1",
    "シナジーポイント2",
    "シナジーポイント3"
  ],
  "stageMatchScore": 98
}
\`\`\`
`;

      const responseText = await generateResilientText(ai, prompt, {
        responseMimeType: "application/json",
      });

      if (!responseText) {
        // Smoothly return fallback fleet recommendation on model unavailability
        const fallbackResult = getFallbackFleetSuggestion(stageName, stageObj, focusMode);
        return res.json({
          success: true,
          ...fallbackResult,
        });
      }

      let parsedJson: any;
      try {
        parsedJson = JSON.parse(responseText);
      } catch (parseErr) {
        // clean up markdown block if present
        const cleaned = responseText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
        parsedJson = JSON.parse(cleaned);
      }

      return res.json({
        success: true,
        ...parsedJson,
      });
    } catch (error: any) {
      console.error("Gemini suggest-fleet error:", error);
      const stageName = typeof req.body?.targetStage === "object" 
        ? (req.body.targetStage.displayName || req.body.targetStage.stageName || "12-4") 
        : (req.body?.targetStage || "12-4");
      const stageObj = typeof req.body?.targetStage === "object" 
        ? req.body.targetStage 
        : { displayName: stageName, level: 110, recommendedAsv: 2000, airThreatLevel: "medium" };
      const fallbackResult = getFallbackFleetSuggestion(stageName, stageObj, req.body?.focusMode || "boss");
      return res.json({
        success: true,
        ...fallbackResult,
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Azur Lane Fleet Manager server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
