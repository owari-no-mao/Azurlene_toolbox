import { StageData, SuggestedFleetResponse } from '../types';

export function getClientSideSuggestedFleet(
  stage: StageData,
  focusMode: 'mob' | 'boss' | 'antiAir' | 'nightAsw' | 'lowCost' = 'boss'
): SuggestedFleetResponse {
  const stageName = stage.displayName || '12-4';
  const isCh15 = stage.chapter === 15 || stage.airThreatLevel === 'extreme' || stageName.includes('15');
  const isCh14 = stage.chapter === 14 || stage.isNightBattle || stage.requiresAsw || stageName.includes('14');

  if (isCh15) {
    return {
      fleetName: `【第15章対空決戦】${stageName} 特化編成`,
      tacticalConcept: '圧倒的制空値と煙幕・連続迎撃で敵航空機ラッシュを無効化する最高峰防空編成',
      focusMode: focusMode,
      mainFleet: [
        {
          slot: 'flagship',
          positionLabel: '主力旗艦',
          shipId: 'musashi',
          shipName: '武蔵 (Musashi)',
          role: '旗艦弾幕・超高火力防壁',
          reason: '中央配置で絶大な重装甲弾幕を展開し、主力を敵砲火から守る守護神。',
          recommendedGears: ['460mm三連装砲', '155mm三連装砲改', '試製152mm対空砲', 'SHS', '一式徹甲弾'],
        },
        {
          slot: 'mainTop',
          positionLabel: '主力僚艦1',
          shipId: 'shinano',
          shipName: '信濃 (Shinano)',
          role: '制空権確保・重桜航空バフ',
          reason: '高制空値と強力な流星収束雷撃。重桜艦船の火力・回避・対空を底上げ。',
          recommendedGears: ['試製天雷', '流星', '試製流星', '油圧カタパルト+13', 'ホーミングビーコン'],
        },
        {
          slot: 'mainBottom',
          positionLabel: '主力僚艦2',
          shipId: 'unicorn_retro',
          shipName: 'ユニコーン改 (Unicorn Retrofit)',
          role: '開幕航空・全体継続回復・防空',
          reason: '開幕即時装填による先制航空攻撃と、前衛および全艦のHP定期回復で道中生存率100%を維持。',
          recommendedGears: ['フライングパンケーキ', 'スピアフィッシュ', '対空レーダー', '油圧カタパルト'],
        },
      ],
      vanguardFleet: [
        {
          slot: 'vanguardLead',
          positionLabel: '前衛先頭 (メインタンク)',
          shipId: 'aegir',
          shipName: 'エーギル (Ägir)',
          role: '超耐久・敵減速デバフ',
          reason: '全艦屈指の耐久値と魚雷接触時の強力な減速フィールドで主力攻撃の命中率を極大化。',
          recommendedGears: ['試製三連装305mmSKC71砲', '四連装磁気魚雷', '57mm連装高角砲L/60', 'VH装甲鋼板', '高性能舵機'],
        },
        {
          slot: 'vanguardCenter',
          positionLabel: '前衛中央 (防空バッファー)',
          shipId: 'san_diego_retro',
          shipName: 'サンディエゴ改 (San Diego Retrofit)',
          role: '対空迎撃の要・対空バフ',
          reason: '対空値トップクラス。スキルによる全艦隊対空強化と無数の対空弾幕で敵艦載機を即時撃墜。',
          recommendedGears: ['138.6mm単装砲Mle1929', '533mm五連装磁気魚雷', '試製六連装ボフォース対空砲', '高性能対空レーダー', '高性能対空レーダー'],
        },
        {
          slot: 'vanguardRear',
          positionLabel: '前衛最後尾 (サブアタッカー)',
          shipId: 'plymouth',
          shipName: 'プリマス (Plymouth)',
          role: '軽巡最高峰砲撃・戦艦バフ',
          reason: '圧倒的な主砲3枠手数の砲撃ダメージに加え、敵への戦艦被ダメージ増加デバフを付与。',
          recommendedGears: ['試製四連装152mm主砲', '57mm連装高角砲', '高性能舵機', 'ビーバーズエムブレム'],
        },
      ],
      generalAdvice: `【第15章 攻略指南】
1. 制空権を「制空確保」にするため、主力に戦闘機数の多い空母（信濃・白龍・ユニコーン改）を配備。
2. 前衛中央にサンディエゴ改を配置し、高性能対空レーダーを2個積んで防空サークルを最大化してください。
3. エーギルを先頭に置くことで敵の激しい自爆ボート・主力砲撃の直撃を耐え抜きます。`,
      keySynergies: [
        '信濃の重桜バフ × 武蔵の規格外弾幕でボス瞬殺',
        'サンディエゴ改の防空サークルで15章の熾烈な航空攻撃を完封',
        'エーギルの減速デバフで空母の収束雷撃命中率を100%近くまで引き上げ',
      ],
      stageMatchScore: 98,
      isMock: true,
    };
  }

  if (isCh14) {
    return {
      fleetName: `【第14章夜戦・対潜撃滅】${stageName} 最適編成`,
      tacticalConcept: '夜戦隠蔽度の維持とヘッジホッグ対潜爆雷で潜水艦・量産艦を迅速排除する戦術編成',
      focusMode: focusMode,
      mainFleet: [
        {
          slot: 'flagship',
          positionLabel: '主力旗艦',
          shipId: 'new_jersey',
          shipName: 'ニュージャージー (New Jersey)',
          role: '高精度砲撃・広域支援弾幕',
          reason: '高い運と命中率で夜戦下の敵を長距離から一撃粉砕。他艦隊支援弾幕も強力。',
          recommendedGears: ['406mm三連装砲Mk7', '試製152mm三連装砲', '試製対空砲', 'SHS', '一式徹甲弾'],
        },
        {
          slot: 'mainTop',
          positionLabel: '主力僚艦1',
          shipId: 'musashi',
          shipName: '武蔵 (Musashi)',
          role: '超重装甲・身代わり防御',
          reason: '味方主力への砲撃を引き受けつつ、圧倒的破壊力の特殊弾幕で大型艦を即座に沈める。',
          recommendedGears: ['460mm三連装砲', '試製155mm三連装砲改', '対空砲', 'VH装甲鋼板', '一式徹甲弾'],
        },
        {
          slot: 'mainBottom',
          positionLabel: '主力僚艦2',
          shipId: 'unicorn_retro',
          shipName: 'ユニコーン改 (Unicorn Retrofit)',
          role: '開幕回復・前衛生存維持',
          reason: '14章の激しい夜戦連戦で削られがちな前衛艦隊のHPを開幕から全快近くまでリカバリー。',
          recommendedGears: ['試製天雷', 'ワイヴァーン', '対空砲', '油圧カタパルト', 'ホーミングビーコン'],
        },
      ],
      vanguardFleet: [
        {
          slot: 'vanguardLead',
          positionLabel: '前衛先頭 (タンク)',
          shipId: 'anchorage',
          shipName: 'アンカレッジ (Anchorage)',
          role: '煙幕シールド・無敵回避',
          reason: '魚雷発射時に展開する煙幕と無敵バリアで、夜戦の集中砲火を完全にシャットアウト。',
          recommendedGears: ['試製203mmSKC三連装砲', '四連装磁気魚雷', '対空砲', '高性能舵機', '改良型ビーコン/修理装置'],
        },
        {
          slot: 'vanguardCenter',
          positionLabel: '前衛中央 (対潜・照明)',
          shipId: 'shimakaze',
          shipName: '島風 (Shimakaze)',
          role: '超雷撃DPS・高速対潜',
          reason: '高い速力と爆発的雷撃火力。ヘッジホッグを装備させることで出現直後の敵潜水艦を瞬殺。',
          recommendedGears: ['114mm連装両用砲MarkIV', '610mm五連装魚雷', '対空砲', 'ヘッジホッグ', '九三式酸素魚雷'],
        },
        {
          slot: 'vanguardRear',
          positionLabel: '前衛最後尾 (夜戦支援)',
          shipId: 'laffey_retro',
          shipName: 'ラフィーII (Laffey II)',
          role: '高対空・高耐久駆逐・対潜',
          reason: '駆逐艦離れした耐久値と驚異的な対空迎撃力。照明弾または対潜ソナーで夜戦視界を確保。',
          recommendedGears: ['138.6mm単装砲', '磁気魚雷', '57mm高角砲', '改良型爆雷投射機', '照明弾'],
        },
      ],
      generalAdvice: `【第14章 夜戦・対潜攻略ポイント】
1. 前衛駆逐艦に「ヘッジホッグ」と「改良型爆雷投射機」を必ず持たせてください。
2. 設備枠に「照明弾」を1つ装備して敵の夜戦隠蔽を解除しましょう。
3. アンカレッジの煙幕スキルで敵のサーチライト照射による集中攻撃を防ぎます。`,
      keySynergies: [
        'アンカレッジの煙幕 × 島風の超速魚雷で安全圏から先制殲滅',
        'ヘッジホッグ装備の駆逐2隻体制で潜水艦事故を完全防止',
        'ユニコーン改の開幕回復で6連戦を常時HP80%以上で維持',
      ],
      stageMatchScore: 97,
      isMock: true,
    };
  }

  // Default Universal Optimal Fleet
  return {
    fleetName: `【${stageName}】最適周回・決戦万能編成`,
    tacticalConcept: `${stageName}の海域特性と燃費効率に最適化された、高安定・高火力シナジー編成`,
    focusMode: focusMode,
    mainFleet: [
      {
        slot: 'flagship',
        positionLabel: '主力旗艦',
        shipId: 'musashi',
        shipName: '武蔵 (Musashi)',
        role: '超高火力砲撃・旗艦弾幕',
        reason: '全海域で通用する圧倒的な単体火力と広範囲特殊弾幕。道中の大型艦も一撃で処理。',
        recommendedGears: ['460mm三連装砲', '試製155mm三連装砲改', '試製対空砲', 'SHS', '一式徹甲弾'],
      },
      {
        slot: 'mainTop',
        positionLabel: '主力僚艦1',
        shipId: 'shinano',
        shipName: '信濃 (Shinano)',
        role: '航空火力・重桜バフ',
        reason: '高い航空ステータスと制空値。武蔵との陣営相乗効果で艦隊全体の火力を劇的に引き上げ。',
        recommendedGears: ['試製天雷', '流星', 'ワイヴァーン', '油圧カタパルト+13', 'ホーミングビーコン'],
      },
      {
        slot: 'mainBottom',
        positionLabel: '主力僚艦2',
        shipId: 'unicorn_retro',
        shipName: 'ユニコーン改 (Unicorn Retrofit)',
        role: '全体即時回復・航空支援',
        reason: '戦闘開始と同時に前衛と主力を回復し、事故被撃沈をゼロに抑える周回必須の軽空母。',
        recommendedGears: ['フライングパンケーキ', 'ワイヴァーン', '対空砲', '油圧カタパルト', 'ホーミングビーコン'],
      },
    ],
    vanguardFleet: [
      {
        slot: 'vanguardLead',
        positionLabel: '前衛先頭 (タンク)',
        shipId: 'aegir',
        shipName: 'エーギル (Ägir)',
        role: '鉄壁タンク・減速サポート',
        reason: '最高クラスの耐久力で先頭被弾を完全に受け止め、主力の集中攻撃チャンスを創出。',
        recommendedGears: ['試製305mm主砲', '四連装磁気魚雷', '57mm高角砲', 'VH装甲鋼板', '高性能舵機'],
      },
      {
        slot: 'vanguardCenter',
        positionLabel: '前衛中央 (対空・手数)',
        shipId: 'san_diego_retro',
        shipName: 'サンディエゴ改 (San Diego Retrofit)',
        role: '対空迎撃・弾幕アタッカー',
        reason: '高い対空性能と弾幕で、12章〜13章の敵航空機を完璧にシャットアウト。',
        recommendedGears: ['138.6mm単装砲', '五連装磁気魚雷', '六連装ボフォース対空砲', '対空レーダー', '高性能舵機'],
      },
      {
        slot: 'vanguardRear',
        positionLabel: '前衛最後尾 (ダメージディーラー)',
        shipId: 'plymouth',
        shipName: 'プリマス (Plymouth)',
        role: '主砲3枠・戦艦与ダメ増バフ',
        reason: '軽巡トップの砲撃火力に加え、旗艦武蔵の砲撃ダメージをさらに底上げする万能アタッカー。',
        recommendedGears: ['試製四連装152mm主砲', '57mm連装高角砲', '高性能舵機', 'ビーバーズエムブレム'],
      },
    ],
    generalAdvice: `【${stageName} 周回・攻略アドバイス】
1. 燃料上限（Oil Cap）が適用される海域のため、Tier SS〜Sの強力な艦船をフルに投入して最速タイムで周回するのが最も時間効率・安全性ともに優れています。
2. 旗艦に武蔵を置くことで、中央からの高威力弾幕が画面全体をカバーし、敵の量産艦・エリート艦を即座に殲滅できます。
3. ユニコーン改の開幕航空攻撃で前衛が常時高ヘルスを維持できるため、完全オート放置周回が可能です。`,
    keySynergies: [
      '武蔵 × 信濃の重桜シナジーで火力・装填・回避を大幅向上',
      'プリマスの旗艦バフ × 武蔵の主砲連射でボスを数秒で撃破',
      'エーギル＋サンディエゴ改で前衛の耐久力と対空防壁が鉄壁',
    ],
    stageMatchScore: 99,
    isMock: true,
  };
}

export function getClientSideDiagnosis(
  stage: StageData,
  customPrompt?: string
): string {
  const stageName = stage.displayName || '12-4';
  const isCh15 = stage.chapter === 15 || stageName.includes('15');
  const isCh14 = stage.chapter === 14 || stageName.includes('14');

  if (isCh15) {
    return `### 🎖️ ${stageName} 戦術診断レポート (GitHub Pages 実行中)
1. **制空権・対空防衛**: 第15章は敵航空母艦・航空機の編隊が極めて強力です。制空値を **${stage.recommendedAsv || 3000}以上** 確保するため、戦闘機4スロット以上の空母2隻と前衛中央に対空特化艦（サンディエゴ改、シラ等）を必ず配置してください。
2. **前衛耐久**: エーギルやアンカレッジなどの超巡・重巡を先頭に置き、VH装甲鋼板＋高性能舵機を装備させてください。
3. **主力保護**: 自爆ボートと航空攻撃の直撃を防ぐため、旗艦には重装甲・高耐久戦艦（武蔵、ニュージャージー）を配備推奨です。`;
  }

  if (isCh14) {
    return `### 🎖️ ${stageName} 夜戦・対潜診断レポート (GitHub Pages 実行中)
1. **対潜哨戒**: 駆逐艦または軽巡に **「ヘッジホッグ対潜爆雷」** を1基装備させてください。敵潜水艦を出現直後に一撃で処理できます。
2. **夜戦対策**: 設備「照明弾」を1つ装備して敵の夜戦隠蔽を解除し、命中率を担保してください。
3. **道中回復**: ユニコーン改またはパーシュースを主力僚艦に編成して前衛生存率を高めましょう。`;
  }

  return `### 🎖️ ${stageName} 総合診断レポート (GitHub Pages 実行中)
1. **火力バランス**: 主力旗艦の徹甲弾/榴弾主砲と、前衛のDPS（プリマス、島風等）がバランスよく機能します。
2. **周回燃費**: 燃料上限が適用される海域の場合、Tier SS/S艦船のフル編成で最速周回が最適解となります。
3. **安全オート周回**: ユニコーン改の開幕回復を搭載することで、連戦中の事故沈没を完全にゼロ化できます。`;
}
