// ============================================================
// THEME SEED #1: 《荒島觀察箱 · 4B班手記》
// A self-contained Seed Cartridge for the Observation Engine.
// Copy & edit this file to create a brand-new themed world!
// ============================================================

export const ISLAND_4B_SEED = {
  id: 'island4b',
  name: '荒島 4B 班',
  title: '荒島觀察箱 · 4B班手記',
  anchorId: 'siu_man',
  convergenceZoneId: 'camp',
  convergenceLabel: '黃昏圍火夜話',
  rebelHideZoneId: 'forest',
  rebelActorId: 'ah_kit',
  directConsumeTags: ['#可飲用', '#可食用', '#避雨'],

  openingDiary: '朝早九點，海風仲有啲涼。阿傑、阿軒同肥仔豪一早散開咗去島上唔同角落，暫時得返我、阿文同嘉欣留喺營地。',
  morningLine: '第 {day} 個工作日朝早九點，大家又陸續醒返開始今日嘅摸索。',
  convergenceOpeningLine: '下午四點九，天邊慢慢染成淡橙色。大家陸續返到營地圍火坐低，講起今日喺唔同角落遇過嘅事。',
  alibiSlipLine: '話音剛落，火堆邊突然靜咗兩秒。嘉欣同阿文望咗我一眼：「……等等，小敏你今日唔係一直留喺營地咩？點解你會知{zone}嘅細節？」',
  rebelBaitLine: '阿傑忽然坐返起身同阿軒眨咗下眼——佢哋頭先似乎係故意演戲試探。',

  notebookTabs: {
    diary: '小敏手記',
    notes: '黑歷史便條',
    sketches: '島上發現',
  },
  weatherLabels: {
    sunny: '微風晴天',
    cloudy: '薄雲微陰',
    rain: '細雨漸密',
    drought: '烈日乾熱',
  },

  awakeningBeats: {
    stage1: '黃昏圍火傾開呢幾日嘅事，阿傑忽然搔搔頭：「好奇怪喎……前日同今日，每次有人見小敏發完陣呆冇耐，就剛剛好有人喺另一邊執到好嘢。會唔會太巧合？」其他人笑佢諗多咗。',
    stage2: '阿文喺火光下慢慢合埋自己本筆記，推咗推眼鏡望住我：「我將呢幾日嘅時間點對過一次……小敏你發呆同大家突然『有直覺』嘅時間重疊率，遠高過普通巧合。」',
    cooperate: '唔知由幾時開始，全班默契地相信有把溫柔嘅視線透過我守望住大家。阿文同阿軒特登行去南岸沙灘，用白色碎石砌出向住天空嘅字句。',
    rebel: '營地氣氛忽然變得好微妙。我行近嗰陣，阿軒同阿文即刻收聲笑住轉話題——佢哋似係認定高處有人偷窺緊，決定故意做啲假動作試探。',
  },

  world: {
    width: 2200,
    height: 1440,
    hasWaves: true,
    cooperateSignPos: { x: 470, y: 1170 },
    basePolygon: [
      [220, 1020], [180, 620], [340, 310], [720, 140], [1260, 130],
      [1760, 210], [2080, 440], [2050, 820], [1740, 1180], [1180, 1310],
      [580, 1320], [260, 1210],
    ],
    patches: [
      { colorKey: 'sandPaper',  pts: [[235, 1185], [270, 970], [670, 955], [790, 1140], [630, 1280], [310, 1270]] },
      { colorKey: 'grassPaper', pts: [[320, 690], [350, 360], [760, 180], [1280, 185], [1480, 460], [1360, 960], [820, 980], [520, 890]] },
      { colorKey: 'kraftLight', pts: [[780, 650], [1120, 635], [1165, 905], [800, 935]] },
      { colorKey: 'eastPaper',  pts: [[1750, 310], [2020, 380], [2030, 740], [1790, 820], [1710, 560]] },
    ],
    tapes: [
      { x: 795, y: 650, rot: -0.45 },
      { x: 1115, y: 640, rot: 0.42 },
    ],
    paths: [
      { colorKey: 'riverPaper', width: 54, start: [1560, 175], ctrl1: [1690, 440], ctrl2: [1610, 760], end: [1715, 1185] },
      { colorKey: 'riverPaper', width: 28, start: [560, 350], ctrl1: [405, 515], end: [255, 690], dryObjectId: 'stream_water' },
    ],
    props: [
      { kind: 'tree', x: 760, y: 250 }, { kind: 'tree', x: 875, y: 210 }, { kind: 'tree', x: 1045, y: 200 },
      { kind: 'tree', x: 1195, y: 225 }, { kind: 'tree', x: 1265, y: 315 }, { kind: 'tree', x: 805, y: 360 },
      { kind: 'tree', x: 660, y: 440 }, { kind: 'tree', x: 1320, y: 480 },
      { kind: 'tree', x: 1835, y: 365 }, { kind: 'tree', x: 1985, y: 420 }, { kind: 'tree', x: 1940, y: 680 }, { kind: 'tree', x: 1815, y: 725 },
    ],
  },

  palette: {
    light: {
      backdrop: '#8fb3c4', waveA: '#a5c4d1', waveB: '#bcd5de',
      kraftBase: '#c9a679', kraftRim: '#9b774e', kraftLight: '#d8ba92',
      sandPaper: '#e7d5b2', grassPaper: '#9cb588', eastPaper: '#89a87a',
      riverPaper: '#7fb0c4', pathDry: '#cab896',
      treeLow: '#6f9464', treeHigh: '#85ab74',
      paperTrim: 'rgba(255, 252, 244, 0.85)', shadow: 'rgba(46, 33, 18, 0.24)',
      ink: '#2d261f', inkSoft: 'rgba(45, 38, 31, 0.56)', standeeRim: '#fcf9f1',
    },
    dark: {
      backdrop: '#1f2d38', waveA: '#263846', waveB: '#2f4556',
      kraftBase: '#695642', kraftRim: '#4a3b2c', kraftLight: '#7b6650',
      sandPaper: '#7d6c53', grassPaper: '#3f5440', eastPaper: '#466147',
      riverPaper: '#355c70', pathDry: '#6c5c49',
      treeLow: '#37523a', treeHigh: '#47684a',
      paperTrim: 'rgba(245, 238, 224, 0.72)', shadow: 'rgba(6, 5, 4, 0.45)',
      ink: '#ede7db', inkSoft: 'rgba(237, 231, 219, 0.58)', standeeRim: '#ede5d5',
    },
  },

  zones: {
    camp:   { id: 'camp',   name: '營地空地', cx: 960,  cy: 780,  slots: [{x:855,y:745},{x:1055,y:735},{x:840,y:855},{x:1075,y:845},{x:960,y:690},{x:965,y:895}] },
    shore:  { id: 'shore',  name: '南岸沙灘', cx: 450,  cy: 1120, slots: [{x:350,y:1090},{x:520,y:1105},{x:430,y:1190},{x:600,y:1165},{x:295,y:1150},{x:490,y:1035}] },
    stream: { id: 'stream', name: '西側小溪', cx: 410,  cy: 520,  slots: [{x:330,y:495},{x:485,y:500},{x:385,y:595},{x:495,y:585},{x:325,y:565},{x:420,y:440}] },
    forest: { id: 'forest', name: '北面密林', cx: 1020, cy: 280,  slots: [{x:910,y:265},{x:1120,y:255},{x:960,y:355},{x:1110,y:345},{x:845,y:325},{x:1030,y:210}] },
    river:  { id: 'river',  name: '急流河岸', cx: 1520, cy: 740,  slots: [{x:1440,y:695},{x:1515,y:825},{x:1415,y:790},{x:1530,y:650},{x:1465,y:880},{x:1390,y:650}] },
    east:   { id: 'east',   name: '東岸高地', cx: 1920, cy: 560,  requiresObjectId: 'vine_bridge', slots: [{x:1860,y:525},{x:1975,y:530},{x:1890,y:635},{x:1995,y:625},{x:1840,y:590},{x:1930,y:470}] },
  },

  objects: [
    { id: 'seawater',     name: '海水',     zone: 'shore',  x: 265,  y: 1215, qty: 99, infinite: true,  glyph: '〰', tags: ['#液體', '#高鹽分'] },
    { id: 'bottle',       name: '透明膠樽', zone: 'shore',  x: 565,  y: 1175, qty: 2,  infinite: false, glyph: '🧴', tags: ['#透明', '#可聚光', '#容器'] },
    { id: 'driftwood',    name: '漂流枯枝', zone: 'shore',  x: 685,  y: 1045, qty: 10, infinite: true,  glyph: '🪵', tags: ['#燃料', '#硬木'] },
    { id: 'clams',        name: '淺灘貝類', zone: 'shore',  x: 375,  y: 1210, qty: 5,  infinite: false, glyph: '🐚', tags: ['#生鮮', '#需加熱'] },
    { id: 'stream_water', name: '山溪水',   zone: 'stream', x: 395,  y: 525,  qty: 7,  infinite: false, glyph: '💧', tags: ['#液體', '#混濁'] },
    { id: 'dry_leaves',   name: '乾枯樹葉', zone: 'forest', x: 845,  y: 375,  qty: 12, infinite: true,  glyph: '🍂', tags: ['#易燃', '#纖維'] },
    { id: 'purple_berry', name: '紫色野果', zone: 'forest', x: 1155, y: 235,  qty: 9,  infinite: true,  glyph: '🫐', tags: ['#果實', '#未知食物'] },
    { id: 'red_bark',     name: '紅樹皮',   zone: 'forest', x: 1215, y: 340,  qty: 8,  infinite: true,  glyph: '🌿', tags: ['#樹皮', '#未知食物'] },
    { id: 'wild_tuber',   name: '野生芋頭', zone: 'forest', x: 980,  y: 195,  qty: 8,  infinite: true,  glyph: '🥔', tags: ['#澱粉', '#需加熱'] },
    { id: 'banana_leaf',  name: '大芭蕉葉', zone: 'forest', x: 795,  y: 255,  qty: 8,  infinite: true,  glyph: '🍃', tags: ['#大葉'] },
    { id: 'vines',        name: '岸邊老藤', zone: 'river',  x: 1555, y: 860,  qty: 7,  infinite: true,  glyph: '🪢', tags: ['#纖維', '#高韌性'] },
    { id: 'flat_stones',  name: '扁平石板', zone: 'river',  x: 1475, y: 585,  qty: 7,  infinite: true,  glyph: '🪨', tags: ['#石材', '#隔熱'] },
    { id: 'east_spring',  name: '東岸山泉', zone: 'east',   x: 1925, y: 470,  qty: 99, infinite: true,  glyph: '⛲', tags: ['#液體', '#可飲用'] },
    { id: 'east_coconut', name: '東岸椰子', zone: 'east',   x: 1985, y: 650,  qty: 12, infinite: true,  glyph: '🥥', tags: ['#可食用', '#可飲用'] },
    { id: 'campfire',     name: '營火',     zone: 'camp',   x: 960,  y: 790,  qty: 0,  infinite: false, isFire: true, byproductId: 'charcoal', nonPinnable: true, tags: ['#熱源', '#照明'] },
    { id: 'charcoal',     name: '木炭',     zone: 'camp',   x: 1030, y: 825,  qty: 0,  infinite: false, glyph: '⬛', tags: ['#木炭吸附'] },
    { id: 'clean_water',  name: '食水',     zone: 'camp',   x: 880,  y: 815,  qty: 1,  infinite: false, glyph: '🥤', nonPinnable: true, tags: ['#液體', '#可飲用'] },
    { id: 'cooked_food',  name: '熟食',     zone: 'camp',   x: 915,  y: 725,  qty: 2,  infinite: false, glyph: '🍲', nonPinnable: true, tags: ['#可食用'] },
    { id: 'shelter',      name: '斜頂草棚', zone: 'camp',   x: 830,  y: 660,  qty: 0,  infinite: false, drawShape: 'shelter', nonPinnable: true, tags: ['#避雨'] },
    { id: 'vine_bridge',  name: '藤蔓索橋', zone: 'river',  x: 1680, y: 715,  qty: 0,  infinite: false, drawShape: 'bridge', nonPinnable: true, tags: ['#渡河通路'] },
  ],

  rules: [
    { id: 'lens_fire',        name: '聚光生火',   inputs: ['#可聚光', '#易燃'],         produces: ['#熱源'],     out: 'campfire',    qty: 1, dryOnly: true, shareOnDemo: true, pinHintObjectId: 'bottle', note: '用眼鏡或透明膠樽對住太陽照落乾葉，竟然真係起得到火。', sightLine: '{name}蹲喺空地對住太陽照咗一陣，乾樹葉忽然冒起白煙點著咗火堆。', edgeCue: '一縷淡煙' },
    { id: 'friction_fire',    name: '鑽木取火',   inputs: ['#硬木', '#纖維'],           produces: ['#熱源'],     out: 'campfire',    qty: 1, dryOnly: true, note: '搵枯木加乾草係咁磨，雖然攰但總算搓出火苗。', sightLine: '{name}滿頭大汗磨咗好耐枯枝，終於搓出火星。', edgeCue: '一縷淡煙' },
    { id: 'collect_charcoal', name: '留起木炭',   inputs: ['#熱源'],                    produces: ['#木炭吸附'], out: 'charcoal',    qty: 2, note: '火堆燒完淨低啲黑炭，阿文話可以吸走水入面嘅雜質。' },
    { id: 'distill_seawater', name: '海水蒸餾',   inputs: ['#高鹽分', '#熱源', '#容器'], produces: ['#可飲用'],   out: 'clean_water', qty: 2, shareOnDemo: true, pinHintObjectId: 'seawater', note: '將海水煲滾用膠樽接水蒸氣，滴出嚟嘅水真係唔鹹。', sightLine: '{name}用膠樽接住滾起嘅海水蒸氣，滴出嚟嘅水試飲一啖竟然唔鹹。' },
    { id: 'charcoal_filter',  name: '木炭濾水',   inputs: ['#混濁', '#木炭吸附'],       produces: ['#可飲用'],   out: 'clean_water', qty: 3, pinHintObjectId: 'charcoal', note: '用木炭濾過嘅溪水清澈好多，飲落終於唔再肚痛。', sightLine: '{name}用木炭碎濾過啲溪水，流出嚟清澈咗唔少。' },
    { id: 'cook_food',        name: '烤熟食材',   inputs: ['#需加熱', '#熱源'],         produces: ['#可食用'],   out: 'cooked_food', qty: 2, shareOnDemo: true, note: '芋頭同貝類擺落火邊烤熟之後，香氣飄晒成個營地。', sightLine: '{name}喺火邊翻烤住芋頭同貝類，香氣慢慢飄開。' },
    { id: 'red_bark_detox',   name: '紅樹皮催吐', inputs: ['#強效催吐'],                produces: ['#解毒'],     out: null,          qty: 0, requiresBH: 'red_bark_emetic', curesStatus: 'poisoned', pinHintObjectId: 'red_bark', note: '昔日搞到狂瀉嘅紅樹皮，原來食錯嘢中毒嗰陣可以催吐救命。', sightLine: '{name}記起紅樹皮狂瀉嘅往事，竟然搵返塊樹皮幫中毒嘅{target}催吐救返佢。' },
    { id: 'build_shelter',    name: '斜頂草棚',   inputs: ['#硬木', '#纖維', '#大葉'],  produces: ['#避雨'],     out: 'shelter',     qty: 1, uniqueOut: true, pinHintObjectId: 'banana_leaf', note: '枯枝搭架、大芭蕉葉斜斜鋪上去，落雨終於有乾爽地方躲。', milestoneSightLine: '{name}搵齊枯枝同大芭蕉葉，喺營地一角搭出個斜頂草棚。' },
    { id: 'build_bridge',     name: '藤蔓索橋',   inputs: ['#高韌性', '#硬木'],         produces: ['#渡河通路'], out: 'vine_bridge', qty: 1, uniqueOut: true, craftZone: 'river', pinHintObjectId: 'vines', note: '岸邊老藤編埋三股繩綁上枯木，架起條搖晃但企得穩嘅過河橋。', milestoneSightLine: '{name}將老藤編好綁上枯木，河面上終於架起一條索橋。', milestoneEdgeCue: '……咚咚' },
    { id: 'stone_warming',    name: '暖石驅寒',   inputs: ['#石材', '#熱源'],           produces: ['#取暖'],     out: null,          qty: 0, curesStatus: 'fever', note: '火堆旁烘熱嘅石板，攬住可以幫發燒同學慢慢回暖。', sightLine: '{name}將烘熱嘅扁平石板遞畀發燒嘅{target}暖身。' },
  ],

  agents: [
    { id: 'siu_man', name: '小敏',   shirt: '#5c8c72', hair: '#2e2926', style: 'bob',      prop: 'book',    observant: true,  startZone: 'camp',   startSlot: 0, knownRules: ['cook_food'], roamZones: ['camp', 'camp', 'camp', 'stream', 'shore'] },
    { id: 'ah_man',  name: '阿文',   shirt: '#4c7391', hair: '#262423', style: 'glasses',  prop: 'glasses', observant: true,  startZone: 'camp',   startSlot: 1, knownRules: ['lens_fire', 'distill_seawater', 'collect_charcoal', 'cook_food'], personalItems: [{ id: 'glasses', name: '眼鏡', tags: ['#透明', '#可聚光'] }], roamZones: ['camp', 'shore', 'stream', 'camp'] },
    { id: 'ah_kit',  name: '阿傑',   shirt: '#c46a45', hair: '#382a22', style: 'headband', prop: 'none',    observant: false, startZone: 'forest', startSlot: 0, knownRules: ['friction_fire'], roamZones: ['forest', 'forest', 'camp', 'river'] },
    { id: 'ka_yan',  name: '嘉欣',   shirt: '#6f648f', hair: '#2c2528', style: 'ponytail', prop: 'sash',    observant: false, startZone: 'camp',   startSlot: 2, knownRules: ['cook_food'], roamZones: ['camp', 'camp', 'stream', 'shore'] },
    { id: 'ah_hin',  name: '阿軒',   shirt: '#9e4b4b', hair: '#222121', style: 'spiky',    prop: 'none',    observant: false, startZone: 'river',  startSlot: 0, knownRules: ['friction_fire'], roamZones: ['river', 'river', 'forest', 'camp'] },
    { id: 'fat_ho',  name: '肥仔豪', shirt: '#b88946', hair: '#3b3026', style: 'hat',      prop: 'none',    observant: false, startZone: 'shore',  startSlot: 1, knownRules: ['stone_warming'], roamZones: ['shore', 'camp', 'forest', 'camp'] },
  ],

  whispers: [
    '風吹過啲紙皮樹影，今日大家都各自散開咗……',
    '嘉欣頭先數咗兩次剩低幾多食水，數完又嘆咗口氣。',
    '阿文推眼鏡嗰下好似仲喺學校實驗室咁。',
    '唔知阿軒去咗東面河邊做咩呢，陣間圍火聽佢點講。',
    '北面樹林靜悄悄，但頭先樹梢好似郁過一下。',
    '肥仔豪一路執枯枝一路哼歌，聽落冇咁驚。',
    '臨近收工鐘數，大家應該就快陸續返營地。',
  ],

  mysteries: [
    {
      key: 'hin_river',
      testimonies: [
        '嘉欣皺住眉開聲：「阿軒，你成個下晝唔見人影，返嚟嗰陣雙手又係泥又係樹汁，你去咗邊？」',
        '阿軒靠住木頭唔太想解釋：「行開下啫，喺樹蔭瞓咗陣覺唔得咩。」',
        '肥仔豪喺旁邊搭嘴：「我頭先喺沙灘遠遠望見東邊河岸啲樹藤郁咗幾下，唔知係咪大風呢？」',
      ],
      choices: [
        { id: 'ask_vines', text: '「你頭先係咪喺急流邊試緊啲老藤夠唔夠韌，想睇下可唔可以過對岸？」', alibiZone: 'river', align: +2, unlockRuleId: 'build_bridge', replyLine: '阿軒愣咗一愣，嘴角竟然微微翹起：「算你眼利，岸邊啲老藤真係好韌，聽日試下編條橋過對岸。」' },
        { id: 'echo_kayan', text: '「嘉欣都係擔心大家……阿軒你係咪收埋咗啲咩冇講出嚟？」', align: -2, replyKind: 'eerie', replyLine: '阿軒臉色一沉，掟低條樹枝行開咗幾步：「乜都係我唔啱，聽日你自己搵方法啦。」' },
        { id: 'stay_gentle', text: '（唔追問，靜靜遞過半杯水）「行咗成日應該口渴喇，飲啖水先啦。」', align: +1, replyLine: '火光劈啪作響，大家都冇再追問落去，只係聽住遠處海浪聲。' },
      ],
    },
    {
      key: 'kit_forest',
      testimonies: [
        '阿文望咗阿傑一眼：「你下晝喺北面密林返嚟之後，臉色一直青青白白，頭先樹林嗰聲叫係咪你？」',
        '阿傑拍拍心口吹牛：「點會呀！我係喺樹林趕走咗隻好大隻嘅野豬啫！」',
        '嘉欣細細聲嘀咕：「佢吹牛嗰陣耳仔會紅……」',
      ],
      choices: [
        { id: 'point_bark', text: '「你係咪啃咗密林深處嗰隻紅色樹皮？嗰隻樹皮食完會狂瀉同想嘔。」', alibiZone: 'forest', align: +1, revealBH: { key: 'red_bark_emetic', title: '紅樹皮狂瀉記', who: '阿傑', note: '阿傑紅住面招認喺密林啃咗紅樹皮狂瀉——原來呢種樹皮有強效催吐作用。', objId: 'red_bark', tag: '#強效催吐' }, replyLine: '阿傑支吾咗兩聲終於招認，原來佢啃咗一啖紅樹皮肚瀉到差啲企唔穩。' },
        { id: 'soft_care', text: '「唔舒服就講出嚟啦，如果誤食咗奇怪植物，記低咗以後大家就唔會再中招。」', align: +2, revealBH: { key: 'red_bark_emetic', title: '紅樹皮狂瀉記', who: '阿傑', note: '阿傑坦白喺密林誤啃紅樹皮狂瀉，抄低作為催吐參考。', objId: 'red_bark', tag: '#強效催吐' }, replyLine: '阿傑摸摸後腦終於坦白，我拎炭筆將呢件事抄低落便條。' },
        { id: 'change_topic', text: '「算啦，冇受傷就好。聽日入林之前記得叫埋人一齊去。」', align: +1, replyLine: '大家笑住收尾，火堆邊恢復平靜。' },
      ],
    },
    {
      key: 'shore_smoke',
      testimonies: [
        '肥仔豪拍拍褲腳啲沙：「今日去南岸執枯枝，石罅邊見到反光嘅膠樽，不過啲海水太鹹飲唔落。」',
        '阿傑嘆氣：「西邊條溪嘅水又濁又帶泥味，飲完個肚咕嚕咕嚕響。」',
        '阿文用樹枝撥弄火堆邊嘅黑炭，若有所思。',
      ],
      choices: [
        { id: 'hint_charcoal', text: '「阿文，你平時堂上唔係講過木炭可以吸走雜質咩？試下用火堆啲炭濾溪水得唔得？」', align: +2, unlockRuleId: 'charcoal_filter', replyLine: '阿文雙眼一亮：「對呀！木炭多孔吸附，加埋膠樽就可以整簡易濾水器！」' },
        { id: 'exact_bottle', text: '「南岸最西邊大石後面仲有兩個透明膠樽，攞返嚟蒸餾海水應該夠全班飲。」', alibiZone: 'shore', align: 0, addObjectId: 'bottle', unlockRuleId: 'distill_seawater', replyLine: '肥仔豪話聽朝即刻去大石後面睇下，阿文亦順勢同大家講解海水蒸餾。' },
        { id: 'listen_only', text: '（靜靜聽大家傾計，只係幫手將今日聽到嘅嘢寫落手記）', align: +1, replyLine: '大家各自講完今日見聞，慢慢靜落嚟望住火苗。' },
      ],
    },
  ],

  goalSelector(agent, eng) {
    const poisoned = eng.state.agents.find(a => a.status === 'poisoned');
    if (poisoned && agent.observant) return { tag: '#解毒' };
    const fever = eng.state.agents.find(a => a.status === 'fever');
    if (fever && (agent.id === 'fat_ho' || agent.id === 'siu_man')) return { tag: '#取暖' };
    if (eng.state.weather === 'rain' && eng.getObject('shelter').qty <= 0) return { tag: '#避雨' };
    if (agent.thirst >= 55) return { tag: '#可飲用' };
    if (agent.hunger >= 55) return { tag: '#可食用' };
    if (eng.getObject('vine_bridge').qty <= 0 && (eng.state.sharedBlueprints.includes('build_bridge') || eng.getObject('vines').pinned > 0) && (agent.id === 'ah_hin' || agent.id === 'ah_kit')) return { tag: '#渡河通路' };
    if (eng.getObject('shelter').qty <= 0 && (eng.state.sharedBlueprints.includes('build_shelter') || eng.getObject('banana_leaf').pinned > 0) && (agent.id === 'fat_ho' || agent.id === 'ka_yan')) return { tag: '#避雨' };
    if (eng.getObject('clean_water').qty < 2 && agent.id === 'ah_man') return { tag: '#可飲用' };
    if (eng.getObject('cooked_food').qty < 2 && (agent.id === 'ka_yan' || agent.id === 'fat_ho')) return { tag: '#可食用' };
    return null;
  },

  onZoneEnter(agent, zoneId, eng) {
    if (agent.id === 'ah_hin' && zoneId === 'river') {
      agent.awayNotice = '阿軒喺外面兜咗成個下晝先返，雙手沾滿泥同樹汁，但乜都冇講。';
      eng.emitEdgeCue(1520, 740, '沙沙聲');
      eng.queueMystery('hin_river');
    } else if (agent.id === 'ah_kit' && zoneId === 'forest') {
      agent.awayNotice = '阿傑由北面密林返嚟嗰陣臉色青青白白，問佢又死口話冇事。';
      eng.emitEdgeCue(1020, 280, '……呀！');
      eng.queueMystery('kit_forest');
    } else if (agent.id === 'fat_ho' && zoneId === 'shore') {
      eng.queueMystery('shore_smoke');
    }
  },

  onDeadlockTrial(agent, goalTag, eng) {
    if (goalTag === '#可食用' && agent.id === 'ah_kit' && !eng.hasBH('red_bark_emetic')) {
      eng.assignZoneSlot(agent, 'forest');
      agent.status = 'diarrhea'; agent.statusTimer = 90;
      eng.queueMystery('kit_forest');
      eng.recordBlackHistory('red_bark_emetic', '紅樹皮狂瀉記', '阿傑', '阿傑餓到啃紅樹皮狂瀉兼作嘔——原來係強效催吐藥。', 'red_bark', '#強效催吐', eng.isNearAnchor(agent.x, agent.y));
    } else if (goalTag === '#避雨' && eng.state.weather === 'rain' && !eng.hasBH('rain_fever')) {
      agent.status = 'fever'; agent.statusTimer = 90;
      eng.recordBlackHistory('rain_fever', '芭蕉葉漏雨發燒', agent.name, `${agent.name}舉住大芭蕉葉擋雨，點知雨水倒灌搞到發燒。`, 'banana_leaf', '#單用漏雨', eng.isNearAnchor(agent.x, agent.y));
    }
  },

  onWeatherChange(w, eng) {
    const sw = eng.getObject('stream_water');
    if (w === 'rain' && sw) { sw.dried = false; sw.qty = Math.min(8, sw.qty + 3); }
    if (w === 'drought' && sw) { sw.dried = true; sw.qty = 0; }
  },

  onNewWorkday(eng) {
    const clams = eng.getObject('clams');
    if (clams && clams.qty < 5) clams.qty += 2;
    const sw = eng.getObject('stream_water');
    if (sw && eng.state.weather !== 'drought' && sw.qty < 6) { sw.dried = false; sw.qty += 2; }
  },

  cooperateWords(eng) {
    if (eng.getObject('vine_bridge').qty <= 0) return 'BRIDGE';
    if (eng.getObject('clean_water').qty <= 1) return 'WATER';
    return 'THX';
  },
};
