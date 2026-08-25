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
        const fallback = `【AI戦術アドバイス（ローカル解析）】
■ 艦隊構成診断:
・主力艦隊と前衛艦隊の役割分担（タンク役・バッファー・アタッカー・回復役）を意識しましょう。
・第13章・第15章などの航空優勢海域では空母・軽空母の戦闘機数および前衛の対空レーダー装備が重要です。
・第14章などの夜戦海域では駆逐艦・軽巡の対潜兵装（ヘッジホッグ・改良型爆雷投射機・ソナー）と照明弾が必須です。
・目標海域: ${stageName || "一般海域"}

■ 推奨事項:
1. 先頭（タンク枠）に高耐久または高回避の重巡・超巡（エーギル、ブレマートン、アンカレッジ等）を配置。
2. 旗艦には弾幕スキル持ち戦艦（ニュージャージー、武蔵等）または中央配置で効果の高い空母を配置。
3. 装備強化値（+10〜+13）を主力アタッカーの主砲・艦載機に優先配分。`;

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

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "アドバイスの生成を完了しました。";

      return res.json({
        success: true,
        analysis: text,
        advice: text,
      });
    } catch (error: any) {
      console.error("Gemini advisor error:", error);
      return res.status(500).json({
        success: false,
        error: error?.message || "AIアドバイザーの呼び出しに失敗しました。",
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
