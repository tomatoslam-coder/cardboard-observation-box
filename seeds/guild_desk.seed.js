// ============================================================
// THEME SEED #2 (Demo Skin): 《公會小姐的日常》
// Proves the exact same Core Engine + Cardboard Renderer can
// run a totally different theme with ZERO engine changes!
// ============================================================

export const GUILD_DESK_SEED = {
  id: 'guild_desk',
  name: '公會小姐的日常',
  title: '邊境公會櫃檯 · 值班手記',
  anchorId: 'clerk_lin',
  convergenceZoneId: 'lobby',
  convergenceLabel: '打烊前酒館吹水',
  rebelHideZoneId: 'ruins',
  rebelActorId: 'rogue_kai',
  directConsumeTags: ['#交差戰利品', '#回氣熱湯'],

  openingDiary: '朝早九點開門掛好木牌。幾隊冒險者一早就接咗委託行晒出城，我照舊坐喺公會櫃檯後面磨墨、整理舊委託單。',
  morningLine: '第 {day} 個工作日朝早九點，櫃檯銅鐘響咗一下，新一日嘅委託板重新掛滿。',
  convergenceOpeningLine: '下午四點九，差唔多到打烊鐘數。出城嘅冒險者陸續推門返入公會酒館，一路飲麥酒一路吹起今日嘅戰績。',
  alibiSlipLine: '櫃檯前面突然靜咗兩秒。大劍士同法師一齊望住我：「……等陣，林小姐你全日都坐喺櫃檯後面，點解會知{zone}入面個機關細節？」',
  rebelBaitLine: '盜賊凱爾交完張假地圖之後偷笑住轉身——佢哋似乎係故意寫錯情報嚟試探櫃檯。',

  notebookTabs: {
    diary: '櫃檯日誌',
    notes: '出醜紀錄簿',
    sketches: '公會攻略貼',
  },
  weatherLabels: {
    sunny: '城內晴朗',
    cloudy: '灰雲壓頂',
    rain: '石板細雨',
    drought: '熱風乾燥',
  },

  awakeningBeats: {
    stage1: '打烊前飲到半醉，盜賊凱爾忽然壓低聲線：「喂，你哋唔覺奇怪咩？每次櫃檯林小姐呆望窗外一陣之後，委託板就會啱啱好有人執到筍嘢？」',
    stage2: '白袍法師艾琳打開羊皮紙對過日期：「近幾次我哋出城突然改變路線嘅時間，全部都同林小姐喺櫃檯出神嘅時間吻合……櫃檯後面係咪有位睇得見全境嘅存在？」',
    cooperate: '冒險者們並冇覺得驚，反而偷偷喺公會門口石磚上用粉筆寫低最缺嘅線索，期待「櫃檯背後嘅指引」再幫佢哋點亮委託板。',
    rebel: '幾位老練冒險者開始對櫃檯起戒心，甚至約好故意交吹大咗嘅假報告，睇下林小姐會唔會講穿煲。',
  },

  world: {
    width: 2200,
    height: 1440,
    hasWaves: false,
    cooperateSignPos: { x: 960, y: 940 },
    basePolygon: [
      [180, 220], [2020, 200], [2060, 1240], [160, 1260],
    ],
    patches: [
      { colorKey: 'lobbyFloor', pts: [[740, 620], [1180, 610], [1200, 960], [730, 970]] },
      { colorKey: 'woodsPaper', pts: [[240, 260], [720, 250], [740, 660], [230, 680]] },
      { colorKey: 'swampPaper', pts: [[250, 820], [660, 810], [680, 1200], [240, 1190]] },
      { colorKey: 'ruinsPaper', pts: [[1380, 250], [1960, 260], [1980, 860], [1360, 840]] },
      { colorKey: 'forgePaper', pts: [[1340, 920], [1920, 930], [1900, 1200], [1320, 1190]] },
    ],
    tapes: [
      { x: 760, y: 625, rot: -0.35 },
      { x: 1160, y: 620, rot: 0.35 },
    ],
    paths: [
      { colorKey: 'roadPaper', width: 34, start: [960, 620], ctrl1: [760, 480], end: [520, 450] },
      { colorKey: 'roadPaper', width: 34, start: [1180, 760], ctrl1: [1320, 640], end: [1620, 560] },
      { colorKey: 'roadPaper', width: 28, start: [960, 960], ctrl1: [720, 1020], end: [480, 1010] },
    ],
    props: [
      { kind: 'counter', x: 960, y: 740 },
      { kind: 'tree', x: 310, y: 340 }, { kind: 'tree', x: 430, y: 310 }, { kind: 'tree', x: 610, y: 350 },
      { kind: 'pillar', x: 1500, y: 360 }, { kind: 'pillar', x: 1840, y: 390 }, { kind: 'pillar', x: 1790, y: 720 },
    ],
  },

  palette: {
    light: {
      backdrop: '#d7cfc1', kraftBase: '#c6ab86', kraftRim: '#8d7252', kraftLight: '#dcc7a6',
      lobbyFloor: '#e5d4b6', woodsPaper: '#97b085', swampPaper: '#8aa8a2', ruinsPaper: '#b9b2a4', forgePaper: '#c7a488',
      roadPaper: '#dfd3bc', pathDry: '#cbbda5',
      treeLow: '#64855a', treeHigh: '#7ba06f',
      paperTrim: 'rgba(255, 252, 245, 0.85)', shadow: 'rgba(42, 32, 22, 0.24)',
      ink: '#2d261f', inkSoft: 'rgba(45, 38, 31, 0.56)', standeeRim: '#fcf9f1',
    },
    dark: {
      backdrop: '#1f1d1b', kraftBase: '#5e5041', kraftRim: '#40352a', kraftLight: '#6e5e4d',
      lobbyFloor: '#6b5e4c', woodsPaper: '#3b4f3c', swampPaper: '#354b49', ruinsPaper: '#4d4a46', forgePaper: '#5e463a',
      roadPaper: '#595146', pathDry: '#4f483e',
      treeLow: '#334a35', treeHigh: '#446146',
      paperTrim: 'rgba(245, 238, 224, 0.72)', shadow: 'rgba(6, 5, 4, 0.45)',
      ink: '#ede7db', inkSoft: 'rgba(237, 231, 219, 0.58)', standeeRim: '#ede5d5',
    },
  },

  zones: {
    lobby: { id: 'lobby', name: '公會大堂', cx: 960,  cy: 780,  slots: [{x:960,y:700},{x:840,y:835},{x:1080,y:835},{x:910,y:895},{x:1025,y:895},{x:825,y:740}] },
    woods: { id: 'woods', name: '藥草密林', cx: 480,  cy: 460,  slots: [{x:380,y:440},{x:560,y:450},{x:460,y:540},{x:600,y:545},{x:360,y:535},{x:480,y:370}] },
    swamp: { id: 'swamp', name: '史萊姆沼', cx: 460,  cy: 1000, slots: [{x:370,y:970},{x:535,y:985},{x:440,y:1085},{x:565,y:1080},{x:345,y:1060},{x:470,y:910}] },
    ruins: { id: 'ruins', name: '古遺跡',   cx: 1660, cy: 550,  slots: [{x:1555,y:510},{x:1750,y:525},{x:1620,y:640},{x:1760,y:645},{x:1525,y:620},{x:1665,y:440}] },
    forge: { id: 'forge', name: '鐵匠工坊', cx: 1620, cy: 1060, slots: [{x:1520,y:1040},{x:1700,y:1045},{x:1580,y:1120},{x:1720,y:1125},{x:1490,y:1110},{x:1620,y:980}] },
  },

  objects: [
    { id: 'hearth',     name: '酒館壁爐', zone: 'lobby', x: 1120, y: 690,  qty: 1,  infinite: false, isFire: true, initialFuel: 100, nonPinnable: true, tags: ['#熱源', '#照明'] },
    { id: 'herb',       name: '銀葉藥草', zone: 'woods', x: 420,  y: 490,  qty: 10, infinite: true,  glyph: '🌿', tags: ['#草藥', '#解毒材料'] },
    { id: 'glow_shroom',name: '螢光毒菇', zone: 'woods', x: 615,  y: 410,  qty: 8,  infinite: true,  glyph: '🍄', tags: ['#未知食物', '#發光'] },
    { id: 'slime_gel',  name: '史萊姆膠', zone: 'swamp', x: 455,  y: 1020, qty: 9,  infinite: true,  glyph: '🫧', tags: ['#黏液', '#防火塗層'] },
    { id: 'rust_key',   name: '生鏽鑰匙', zone: 'ruins', x: 1690, y: 575,  qty: 4,  infinite: false, glyph: '🗝️', tags: ['#機關鑰匙', '#鐵件'] },
    { id: 'iron_ore',   name: '粗糙礦石', zone: 'forge', x: 1640, y: 1050, qty: 9,  infinite: true,  glyph: '🪨', tags: ['#礦材', '#重物'] },
    { id: 'guild_soup', name: '公會熱湯', zone: 'lobby', x: 820,  y: 890,  qty: 2,  infinite: false, glyph: '🍲', nonPinnable: true, tags: ['#回氣熱湯'] },
    { id: 'trophy_box', name: '委託戰利品',zone: 'lobby', x: 1050, y: 745,  qty: 1,  infinite: false, glyph: '📦', nonPinnable: true, tags: ['#交差戰利品'] },
  ],

  rules: [
    { id: 'brew_soup',   name: '藥草熱湯', inputs: ['#草藥', '#熱源'],           produces: ['#回氣熱湯'],   out: 'guild_soup', qty: 2, shareOnDemo: true, pinHintObjectId: 'herb', note: '銀葉藥草落鍋煲熱湯，返嚟吹水嘅冒險者個個飲到面紅紅。', sightLine: '{name}拎咗把銀葉草去壁爐煲熱湯，成個大堂都香噴噴。' },
    { id: 'slime_coat',  name: '史萊姆防滑油', inputs: ['#黏液', '#礦材'],       produces: ['#交差戰利品'], out: 'trophy_box', qty: 2, pinHintObjectId: 'slime_gel', note: '鐵匠將史萊姆膠混埋礦粉，整出意外好用嘅防銹油交差。', edgeCue: '叮叮噹噹' },
    { id: 'ruin_unlock', name: '開啟遺跡暗門', inputs: ['#機關鑰匙', '#發光'],   produces: ['#交差戰利品'], out: 'trophy_box', qty: 3, craftZone: 'ruins', pinHintObjectId: 'rust_key', note: '用生鏽鑰匙加螢光菇照路，順利打開遺跡最入面個小石室。', edgeCue: '隆隆聲' },
  ],

  agents: [
    { id: 'clerk_lin',  name: '林小姐', shirt: '#5b7a8c', hair: '#382a26', style: 'ponytail', prop: 'ledger', observant: true,  startZone: 'lobby', startSlot: 0, knownRules: ['brew_soup'], roamZones: ['lobby'] },
    { id: 'knight_leo', name: '雷歐',   shirt: '#9c524c', hair: '#2e2621', style: 'headband', prop: 'shield', observant: false, startZone: 'ruins', startSlot: 0, knownRules: ['ruin_unlock'], roamZones: ['ruins', 'forge', 'lobby'] },
    { id: 'mage_erin',  name: '艾琳',   shirt: '#695c8c', hair: '#302b38', style: 'wizard',   prop: 'book',   observant: true,  startZone: 'woods', startSlot: 0, knownRules: ['brew_soup', 'ruin_unlock'], roamZones: ['woods', 'ruins', 'lobby'] },
    { id: 'rogue_kai',  name: '凱爾',   shirt: '#4a6b57', hair: '#222121', style: 'spiky',    prop: 'none',   observant: false, startZone: 'swamp', startSlot: 0, knownRules: ['slime_coat'], roamZones: ['swamp', 'ruins', 'lobby'] },
    { id: 'smith_bo',   name: '老波',   shirt: '#b07b42', hair: '#4a433d', style: 'hat',      prop: 'none',   observant: false, startZone: 'forge', startSlot: 0, knownRules: ['slime_coat'], roamZones: ['forge', 'lobby', 'swamp'] },
  ],

  whispers: [
    '櫃檯後面支鵝毛筆唔知跌咗去邊，又係平靜嘅一個上午。',
    '雷歐出城嗰陣把劍聲響到成條街都聽到。',
    '艾琳走之前借走咗張舊草圖，唔知去遺跡搵唔搵到嘢。',
    '委託板角落嗰張史萊姆任務掛咗三日仲未有人揭。',
    '差不多到打烊時間，酒館爐火已經開始暖起上嚟。',
  ],

  mysteries: [
    {
      key: 'leo_boast',
      testimonies: [
        '雷歐一掌拍落櫃檯：「林小姐！我今日喺古遺跡一劍劈開道石門，入面仲差啲同巨龍隻揪！」',
        '艾琳喺旁邊涼涼咁插句嘴：「……但你塊盾乾淨到一粒灰都冇，靴底反而全係沼澤泥。」',
        '凱爾忍笑飲咗啖麥酒，冇出聲。',
      ],
      choices: [
        { id: 'expose_swamp', text: '「你靴底啲黏液係史萊姆沼澤嘅膠質，而且你根本冇拎到遺跡把生鏽鑰匙喎。」', alibiZone: 'ruins', align: -1, unlockRuleId: 'slime_coat', replyLine: '雷歐成塊面紅晒，老波反而拍掌笑話啲史萊姆膠拎去鐵匠鋪仲值錢。' },
        { id: 'play_along', text: '「辛苦晒大劍士～不如順手將靴底啲史萊姆膠刮畀老波做防銹油？」', align: +2, unlockRuleId: 'slime_coat', replyLine: '雷歐即刻順台階落，仲話聽日再去幫手採多啲返嚟。' },
        { id: 'stamp_quiet', text: '（笑笑口幫佢喺委託單蓋個印）「平安返到嚟就好，飲碗熱湯先啦。」', align: +1, replyLine: '大堂笑聲不斷，又係平靜收工嘅一晚。' },
      ],
    },
    {
      key: 'erin_shroom',
      testimonies: [
        '艾琳拎住隻發光蘑菇放上櫃檯：「藥草林深處呢種菇會自己發光，但凱爾話食落肚可能會肚痛。」',
        '凱爾急住否認：「我係聽隔離村講咋，絕對唔係我自己咬過一啖！」',
      ],
      choices: [
        { id: 'log_shroom', text: '「唔緊要啦，我記低佢唔食得但可以帶入古遺跡照明，聽日貼上公會板。」', align: +2, unlockRuleId: 'ruin_unlock', revealBH: { key: 'shroom_bite', title: '凱爾偷咬螢光菇記', who: '凱爾', note: '螢光菇咬落會麻嘴，但拎入黑漆漆嘅古遺跡當燈用一流。', objId: 'glow_shroom', tag: '#發光' }, replyLine: '艾琳點頭讚呢個諗法實用，凱爾偷偷鬆咗口氣。' },
        { id: 'tease_kai', text: '「凱爾你條脷尖仲發緊微光喎，睇嚟真係好味？」', alibiZone: 'woods', align: -1, revealBH: { key: 'shroom_bite', title: '凱爾偷咬螢光菇記', who: '凱爾', note: '凱爾試咬螢光菇搞到條脷發光半個鐘。', objId: 'glow_shroom', tag: '#發光' }, replyLine: '全場大笑，但凱爾忽然愣咗一下望住我。' },
        { id: 'just_note', text: '（默不作聲收好隻菇放入櫃檯抽屜）', align: +1, replyLine: '夜色漸濃，公會準備熄燈收工。' },
      ],
    },
  ],

  goalSelector(agent, eng) {
    if (agent.id === 'clerk_lin') return null; // Receptionist stays calmly at the guild counter!
    if (agent.hunger >= 55) return { tag: '#回氣熱湯' };
    if (eng.getObject('trophy_box').qty < 3) return { tag: '#交差戰利品' };
    return null;
  },

  onZoneEnter(agent, zoneId, eng) {
    if (agent.id === 'knight_leo' && zoneId === 'ruins') {
      agent.awayNotice = '雷歐推門返入大堂嗰陣成靴都係淡綠色沼澤泥，仲死撐話啱啱去完古遺跡。';
      eng.queueMystery('leo_boast');
    } else if (agent.id === 'rogue_kai' && zoneId === 'woods') {
      eng.queueMystery('erin_shroom');
    }
  },

  cooperateWords() { return 'HINT?'; },
};
