// Every picture of the file, in file order. k = grading rule for the name, p = rule for "present in".
// Rule: {must:[group,...], also:[group,...]}  a group is "word|synonym|synonym". must = no mark without it, also = half mark without it.
// A list of rules means that any one of them is enough.
const STAGES = [
  { id: 'powder', name: 'Dusting powders', ar: 'معاهم الـ Description' },
  { id: 'crystal', name: 'Calcium oxalate crystals', ar: 'أشكال الكريستالات' },
  { id: 'secret', name: 'Secretory structures', ar: 'زيوت و vittae و latex' },
  { id: 'hair', name: 'Non-glandular hairs', ar: 'الشعيرات العادية' },
  { id: 'gland', name: 'Glandular hairs', ar: 'الـ head والـ stalk' },
  { id: 'stoma', name: 'Stomata', ar: 'الأربع أنواع' },
  { id: 'tissue', name: 'Plant tissues', ar: 'الأنسجة' },
  { id: 'starch', name: 'Starch', ar: 'جزء الميكروسكوب، بره الامتحان الكامل', extra: true },
];
const HAIR = 'hair|hairs|trichome|trichomes', CAOX = ['calcium', 'oxalate'], CR = 'crystal|crystals';
const STO = 'stomata|stoma', TIS = 'tissue|tissues', STK = 'stalk|stalked';
const MEN = 'mentha|mint|peppermint', BEL = 'belladonna|atropa', HYO = 'hyoscyamus', CAP = 'capsicum';
const r = (must, also = []) => ({ must: [].concat(must), also: [].concat(also) });

const ITEMS = [
  { id: 'talc', s: 'powder', img: ['talc'], name: 'Dusting powder (Talc)', k: r('talc|talcum', ['dusting', 'powder']),
    desc: ['Different shapes', 'Examples: thin transparent plates', 'Laminated particles'], d: ['different+shape|shapes', 'thin|transparent|plates|plate', 'laminated'] },
  { id: 'chalk', s: 'powder', img: ['chalk'], name: 'Dusting powder (Chalk)', k: r('chalk', ['dusting', 'powder']),
    desc: ['Different shapes', 'Examples: cubical', 'Irregular in shape'], d: ['different+shape|shapes', 'cubical|cubic|cube|cubes', 'irregular'] },
  { id: 'kiesel', s: 'powder', img: ['kiesel'], name: 'Dusting powder (Kieselguhr)', k: r('kieselguhr', ['dusting', 'powder']),
    desc: ['Different shapes', 'Examples: discoid, triangular & pinnate', 'Having diagnostic sculptures'], d: ['different+shape|shapes', 'discoid|triangular|pinnate', 'sculptures|sculpture'] },

  { id: 'cluster', s: 'crystal', img: ['cluster'], name: 'Cluster crystal of Calcium Oxalate', k: r('cluster|clusters', [CR, ...CAOX]), where: 'Rhubarb', p: r('rhubarb|rheum') },
  { id: 'sheath', s: 'crystal', img: ['sheath-a', 'sheath-b'], name: 'Crystal sheath of Calcium Oxalate', k: r('sheath', [CR, ...CAOX]), where: 'Senna / Liquorice', p: r('senna|liquorice|licorice|glycyrrhiza') },
  { id: 'layer', s: 'crystal', img: ['layer-a', 'layer-b'], name: 'Crystal layer of Calcium Oxalate', k: r('layer', [CR, ...CAOX]), where: 'Datura', p: r('datura') },
  { id: 'idio', s: 'crystal', img: ['idio-a', 'idio-b'], name: 'Idioblast of Calcium Oxalate', k: r('idioblast|idioblasts', CAOX), where: 'Belladonna', p: r(BEL) },
  { id: 'styloid', s: 'crystal', img: ['styloid-a', 'styloid-b'], name: 'Styloid prisms of Calcium Oxalate', k: r('styloid|styloids', ['prisms|prism', ...CAOX]), where: 'Quillaia', p: r('quillaia|quillaja') },
  { id: 'raph', s: 'crystal', img: ['raph-a', 'raph-b'], name: 'Raphides (acicular crystals) of Calcium Oxalate', k: r('raphides|raphide|acicular', CAOX), where: 'Squill', p: r('squill|urginea') },

  { id: 'schizo', s: 'secret', img: ['schizo-a', 'schizo-b'], name: 'Schizolysigenous oil gland', k: r('schizolysigenous', ['oil', 'gland|glands']), where: 'Clove', p: r('clove|cloves') },
  { id: 'unvit', s: 'secret', img: ['unvit-a', 'unvit-b'], name: 'Unbranched vittae', k: r('unbranched|nonbranched', 'vittae|vitta'), where: 'Fennel', p: r('fennel') },
  { id: 'oilcell', s: 'secret', img: ['oilcell-a', 'oilcell-b'], name: 'Secretory oil cell', k: r(['oil', 'cell|cells'], 'secretory'), where: 'Ginger', p: r('ginger') },
  { id: 'brvit', s: 'secret', img: ['brvit-a', 'brvit-b'], name: 'Branched vittae', k: r('branched', 'vittae|vitta'), where: 'Anise', p: r('anise|aniseed') },
  { id: 'nonart', s: 'secret', img: ['nonart-a', 'nonart-b'], name: 'Non-articulate latex cells', k: r('nonarticulate|nonarticulated', ['latex', 'cells|cell']), where: 'Euphorbia', p: r('euphorbia') },
  { id: 'art', s: 'secret', img: ['art-a', 'art-b'], name: 'Articulate latex vessels', k: r('articulate|articulated', ['latex', 'vessels|vessel']), where: 'Rubber tree', p: r('rubber|hevea') },

  { id: 'warty', s: 'hair', img: ['warty-a', 'warty-b'], name: 'Unicellular non-glandular hair (warty / conical)', k: r('unicellular|warty|conical', ['nonglandular|warty|conical', HAIR]), where: 'Senna', p: r('senna') },
  { id: 'uniser', s: 'hair', img: ['uniser'], name: 'Uniseriate hair', k: r('uniseriate', HAIR), where: 'Datura', p: r('datura') },
  { id: 'twin', s: 'hair', img: ['twin'], name: 'Twin hair', k: r('twin', HAIR), where: 'Arnica', p: r('arnica') },
  { id: 'biser', s: 'hair', img: ['biser'], name: 'Biseriate hair', k: r('biseriate', HAIR), where: 'Calendula', p: r('calendula') },
  { id: 'pluri', s: 'hair', img: ['pluri'], name: 'Pluriseriate hair', k: r('pluriseriate', HAIR), where: 'Cumin', p: r('cumin') },
  { id: 'stell', s: 'hair', img: ['stell'], name: 'Stellate hair', k: r('stellate', HAIR), where: 'Hibiscus / Boldo', p: r('hibiscus|boldo') },
  { id: 'pelt', s: 'hair', img: ['pelt'], name: 'Peltate hair', k: r('peltate', HAIR), where: 'Oleae (Mentha family examples)', p: r('oleae|olea|olive|' + MEN) },
  { id: 'cande', s: 'hair', img: ['cande-a', 'cande-b'], name: 'Candelabra hair', k: r('candelabra', HAIR), where: 'Verbascum', p: r('verbascum') },
  { id: 'tsh', s: 'hair', img: ['tsh'], name: 'T-shaped hair', k: r('tshaped|tshape', HAIR), where: 'Pyrethrum', p: r('pyrethrum') },

  { id: 'labi', s: 'gland', img: ['labi-a', 'labi-b', 'labi-c', 'labi-d'], name: 'Labiaceous hair', k: r('labiaceous|labiaceae|labiate', HAIR), where: 'Mentha', p: r(MEN) },
  { id: 'unihead', s: 'gland', img: ['unihead'], name: 'Unicellular head hair', k: r(['unicellular', 'head'], HAIR), where: 'Mentha', p: r(MEN) },
  { id: 'bihead', s: 'gland', img: ['bihead'], name: 'Bicellular head hair', k: r('bicellular', ['head', HAIR]), where: 'Digitalis', p: r('digitalis') },
  { id: 'multi1', s: 'gland', img: ['multi1'], name: 'Multicellular head hair', k: r('multicellular', ['head', HAIR]), where: 'Belladonna', p: r(BEL) },
  { id: 'multi2', s: 'gland', img: ['multi2'], name: 'Multicellular head hair', k: [r('multicellular', ['head', HAIR]), r('labiaceous|labiaceae|labiate', HAIR)], where: 'Belladonna', p: r(BEL + '|' + MEN),
    note: 'خد بالك: الملف كاتب عليها Multicellular head hair / Belladonna، بس الرسمة نفسها شكل الـ Labiaceous hair بتاع الـ Mentha. اللعبة بتقبل الإجابتين، واسأل الدكتور عليها.' },
  { id: 'unistalk', s: 'gland', img: ['unistalk'], name: 'Uniseriate stalk', k: r('uniseriate', STK), where: 'Belladonna', p: r(BEL) },
  { id: 'bistalk', s: 'gland', img: ['bistalk'], name: 'Biseriate stalk', k: r('biseriate', STK), where: 'Chamomile', p: r('chamomile|camomile|matricaria') },
  { id: 'plustalk', s: 'gland', img: ['plustalk'], name: 'Pluriseriate stalk', k: r('pluriseriate', STK), where: 'Cannabis', p: r('cannabis') },
  { id: 'brstalk', s: 'gland', img: ['brstalk-a', 'brstalk-b'], name: 'Branched stalk hair', k: r('branched', STK), where: 'Hyoscyamus muticus', p: r(HYO, 'muticus') },

  { id: 'anomo', s: 'stoma', img: ['anomo-a', 'anomo-b'], name: 'Anomocytic stomata', k: r('anomocytic', STO), where: 'Digitalis', p: r('digitalis') },
  { id: 'aniso', s: 'stoma', img: ['aniso-a', 'aniso-b'], name: 'Anisocytic stomata', k: r('anisocytic', STO), where: 'Datura / Belladonna', p: r('datura|' + BEL) },
  { id: 'para', s: 'stoma', img: ['para-a', 'para-b'], name: 'Paracytic stomata', k: r('paracytic', STO), where: 'Senna', p: r('senna') },
  { id: 'dia', s: 'stoma', img: ['dia-a', 'dia-b'], name: 'Diacytic stomata', k: r('diacytic', STO), where: 'Mentha', p: r(MEN) },

  { id: 'paren', s: 'tissue', img: ['paren-a', 'paren-b'], name: 'Parenchymatous tissue', k: r('parenchymatous|parenchyma', TIS), where: 'Pith of Mentha stem', p: r(MEN, 'pith') },
  { id: 'collen', s: 'tissue', img: ['collen-a', 'collen-b'], name: 'Collenchymatous tissue', k: r('collenchymatous|collenchyma', TIS), where: 'Corners of Mentha stem', p: r(MEN, 'corners|corner') },
  { id: 'chlor', s: 'tissue', img: ['chlor-a', 'chlor-b'], name: 'Chlorenchymatous tissue', k: r('chlorenchymatous|chlorenchyma', TIS), where: 'Lamina of Hyoscyamus leaf', p: r(HYO, 'lamina|leaf') },
  { id: 'fib', s: 'tissue', img: ['fib-a', 'fib-b'], name: 'Sclerenchymatous tissue (fibers)', k: r('fibers|fiber|fibres|fibre', 'sclerenchymatous|sclerenchyma|phloem'), where: 'Phloem of Cinchona bark', p: r('cinchona', 'phloem|bark') },
  { id: 'catgut', s: 'tissue', img: ['catgut-a', 'catgut-b'], name: 'Epidermis (cat gut)', k: [r('epidermis|catgut')], where: 'Capsicum seed', p: r(CAP, 'seed|seeds') },
  { id: 'stone', s: 'tissue', img: ['stone-a', 'stone-b'], name: 'Sclerenchymatous tissue (sclereids)', k: [r('sclereids|sclereid|sclerides|scleride', 'sclerenchymatous|sclerenchyma'), r(['stone', 'cells|cell'])], where: 'Olive stone / Capsicum seed coat', p: r('olive|' + CAP) },

  { id: 'potato', s: 'starch', img: ['potato'], name: 'Potato starch', k: r('potato', 'starch'), info: 'Oval · the biggest · eccentric hilum · concentric striations · simple or semi compound' },
  { id: 'wheat', s: 'starch', img: ['wheat'], name: 'Wheat starch', k: r('wheat', 'starch'), info: 'Circular or lenticular · slightly large · hilum not recognizable · concentric striations · simple' },
  { id: 'maize', s: 'starch', img: ['maize'], name: 'Maize starch', k: r('maize|corn', 'starch'), info: 'Polygonal with rounded angle · small · centric hilum (radiating cleft) · no striations · simple' },
  { id: 'rice', s: 'starch', img: ['rice'], name: 'Rice starch', k: r('rice', 'starch'), info: 'Polygonal with acute angles · the smallest · hilum not recognizable · no striations · compound' },
];
