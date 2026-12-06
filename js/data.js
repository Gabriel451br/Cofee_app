/*
 * Dados de métodos, tabela de moagem (Timemore C3) e receitas.
 *
 * Cliques contados a partir do zero: feche as mós totalmente (sentido
 * horário, sem forçar) e gire no anti-horário contando cada clique.
 *
 * Fontes da tabela do C3/C3S (mós S2C):
 *  - Manual Timemore (C3 / C3S): espresso 7–8, coado (pour over) 13–16,
 *    prensa francesa 17–20; evitar 0–6 cliques (desgasta as mós).
 *  - Faixas da comunidade (Honest Coffee Guide, The Basic Barista,
 *    BrewMark) para os métodos que o manual não cobre.
 *
 * Despejos: `frac` = fração acumulada da água (quente) na balança ao fim do
 * despejo; `at` = segundos desde o início. `marks` = avisos sem água
 * (mexer, virar, pressionar...). Ambos alimentam o cronômetro.
 */

const GRINDER = {
  name: 'Timemore C3',
  maxClicks: 30,
  // Tabela por método. `official` só quando vem do manual da Timemore.
  table: [
    { method: 'Turco', size: 'Extrafina', official: null, ref: [2, 5], note: 'Limite do C3 — abaixo de 6 cliques desgasta as mós.' },
    { method: 'Espresso', size: 'Fina', official: [7, 8], ref: [5, 10], note: 'O C3 alcança, mas tem poucos ajustes nessa faixa.' },
    { method: 'Moka', size: 'Fina a média-fina', official: null, ref: [10, 13] },
    { method: 'AeroPress', size: 'Média-fina', official: null, ref: [11, 16], note: 'Até 20+ em receitas de infusão longa.' },
    { method: 'V60 / coado', size: 'Média', official: [13, 16], ref: [11, 18] },
    { method: 'Melitta / Kalita', size: 'Média', official: null, ref: [14, 17] },
    { method: 'Clever / Switch', size: 'Média', official: null, ref: [15, 18] },
    { method: 'Chemex', size: 'Média-grossa', official: null, ref: [18, 21], note: 'Filtro grosso: moa mais grosso para não entupir.' },
    { method: 'Prensa francesa', size: 'Grossa', official: [17, 20], ref: [17, 24] },
    { method: 'Cold brew', size: 'Extragrossa', official: null, ref: [22, 26] },
  ],
};

/* Escolha pela moagem → cliques. */
const GRIND_SIZES = [
  { id: 'extrafina', name: 'Extrafina', clicks: [2, 5], uses: 'Turco' },
  { id: 'fina', name: 'Fina', clicks: [6, 9], uses: 'Espresso' },
  { id: 'media-fina', name: 'Média-fina', clicks: [10, 13], uses: 'Moka, AeroPress, V60 gelado' },
  { id: 'media', name: 'Média', clicks: [13, 17], uses: 'V60, Melitta, Kalita, Clever' },
  { id: 'media-grossa', name: 'Média-grossa', clicks: [17, 21], uses: 'Chemex, 4:6, Prensa (Hoffmann)' },
  { id: 'grossa', name: 'Grossa', clicks: [20, 24], uses: 'Prensa clássica' },
  { id: 'extragrossa', name: 'Extragrossa', clicks: [22, 28], uses: 'Cold brew' },
];

const METHODS = [
  { id: 'v60', name: 'Hario V60', emoji: '🔻', type: 'Filtrado', clicks: [13, 16] },
  { id: 'melitta', name: 'Melitta', emoji: '🔺', type: 'Filtrado', clicks: [14, 17] },
  { id: 'kalita', name: 'Kalita Wave', emoji: '〰️', type: 'Filtrado', clicks: [14, 17] },
  { id: 'chemex', name: 'Chemex', emoji: '⏳', type: 'Filtrado', clicks: [18, 21] },
  { id: 'clever', name: 'Clever Dripper', emoji: '🫖', type: 'Imersão + filtro', clicks: [15, 18] },
  { id: 'aeropress', name: 'AeroPress', emoji: '💉', type: 'Imersão + pressão', clicks: [11, 16] },
  { id: 'prensa', name: 'Prensa francesa', emoji: '🧪', type: 'Imersão', clicks: [17, 21] },
  { id: 'moka', name: 'Moka Bialetti', emoji: '🔥', type: 'Pressão (fogão)', clicks: [10, 13] },
  { id: 'coldbrew', name: 'Cold brew', emoji: '🧊', type: 'Imersão a frio', clicks: [22, 26] },
];

const RECIPES = [
  {
    id: 'v60-hoffmann',
    method: 'v60',
    name: 'V60 — 1 xícara (James Hoffmann)',
    coffee: 15, water: 250,
    temp: [92, 96],
    time: [165, 210],
    clicks: [14, 16],
    filter: 'Papel V60 enxaguado com água quente (descarte essa água)',
    pours: [
      { at: 0, frac: 0.2, label: 'Bloom — molhe todo o pó e gire o V60' },
      { at: 45, frac: 0.4, label: 'Despejo em espiral no centro' },
      { at: 70, frac: 0.6, label: 'Despejo' },
      { at: 80, frac: 0.8, label: 'Despejo' },
      { at: 90, frac: 1.0, label: 'Último despejo' },
    ],
    marks: [
      { at: 100, label: 'Mexa 1× horário e 1× anti-horário, depois gire o V60' },
    ],
    steps: [
      'Faça um buraquinho no centro do café antes do bloom.',
      'Despeje devagar e no centro, sem bater nas paredes do filtro.',
      'Após o último despejo, mexa de leve e gire o V60 para nivelar a cama.',
      'Deixe drenar: a cama deve ficar plana, terminando entre 2:45 e 3:30.',
    ],
    tips: ['Drenou antes de 2:45? Feche 1 clique. Passou de 3:30? Abra 1 clique.'],
    sizes: [
      { label: '1 xícara', coffee: 15, water: 250 },
      { label: '2 xícaras', coffee: 30, water: 500 },
    ],
  },
  {
    id: 'v60-46',
    method: 'v60',
    name: 'V60 — Método 4:6 (Tetsu Kasuya)',
    coffee: 20, water: 300,
    temp: [90, 93],
    time: [210, 225],
    clicks: [17, 19],
    filter: 'Papel V60 02 enxaguado',
    pours: [
      { at: 0, frac: 0.2, label: '1º — os 40% iniciais definem doçura/acidez' },
      { at: 45, frac: 0.4, label: '2º' },
      { at: 90, frac: 0.6, label: '3º — os 60% finais definem a intensidade' },
      { at: 135, frac: 0.8, label: '4º' },
      { at: 180, frac: 1.0, label: '5º' },
    ],
    marks: [{ at: 210, label: 'Retire o V60, mesmo que ainda tenha água' }],
    steps: [
      'Moagem mais grossa que o normal — é o que permite os 5 despejos.',
      'Cada despejo é rápido e no centro; o café drena entre um e outro.',
      'Retire o V60 aos 3:30.',
    ],
    tips: [
      'Mais doce: 1º despejo menor (50 g) e 2º maior (70 g). Mais ácido: o inverso.',
      'Mais forte: divida os 60% finais em 3 despejos. Mais leve: em 2.',
    ],
  },
  {
    id: 'v60-gelado',
    method: 'v60',
    name: 'V60 gelado (método japonês)',
    coffee: 20, water: 320,
    iceFrac: 0.375,
    temp: [94, 96],
    time: [150, 180],
    clicks: [12, 14],
    filter: 'Papel V60 02 enxaguado (descarte a água antes de pôr o gelo)',
    pours: [
      { at: 0, frac: 0.25, label: 'Bloom — molhe todo o pó' },
      { at: 45, frac: 0.6, label: 'Despejo em espiral' },
      { at: 90, frac: 1.0, label: 'Último despejo' },
    ],
    marks: [],
    steps: [
      'Coloque o gelo na jarra ANTES de começar e tare a balança com o café no V60.',
      'Os valores da balança já consideram só a água quente (o gelo é tarado).',
      'Ao terminar, gire a jarra até o gelo derreter e sirva sobre gelo novo.',
    ],
    tips: ['Moagem 1–2 cliques mais fina que o V60 quente compensa a menor água quente.'],
  },
  {
    id: 'melitta-classico',
    method: 'melitta',
    name: 'Melitta — coado clássico 1:15',
    coffee: 20, water: 300,
    temp: [92, 95],
    time: [180, 240],
    clicks: [14, 17],
    filter: 'Papel Melitta 102 com as costuras dobradas, bem enxaguado',
    pours: [
      { at: 0, frac: 0.13, label: 'Bloom — molhe todo o pó' },
      { at: 30, frac: 0.47, label: 'Despejo lento em espiral' },
      { at: 60, frac: 0.73, label: 'Despejo' },
      { at: 90, frac: 1.0, label: 'Último despejo' },
    ],
    marks: [],
    steps: [
      'A Melitta drena devagar (furos pequenos): despeje no centro, evitando as paredes.',
      'Mantenha o nível de água sempre abaixo da borda do café.',
      'Drenagem completa entre 3:00 e 4:00.',
    ],
    tips: ['Passou de 4:30? Abra 2 cliques — o filtro Melitta entope com finos.'],
    sizes: [
      { label: '1 xícara', coffee: 15, water: 225 },
      { label: '2 xícaras', coffee: 20, water: 300 },
      { label: '3 xícaras', coffee: 30, water: 450 },
    ],
  },
  {
    id: 'kalita-185',
    method: 'kalita',
    name: 'Kalita Wave 185 — 5 despejos',
    coffee: 20, water: 320,
    temp: [92, 95],
    time: [195, 225],
    clicks: [14, 17],
    filter: 'Papel Wave 185 (não amasse as ondas)',
    pours: [
      { at: 0, frac: 0.15, label: 'Bloom' },
      { at: 40, frac: 0.4, label: 'Despejo' },
      { at: 70, frac: 0.65, label: 'Despejo' },
      { at: 100, frac: 0.85, label: 'Despejo' },
      { at: 130, frac: 1.0, label: 'Último despejo' },
    ],
    marks: [],
    steps: ['Despejos pequenos, em círculos no centro.', 'Drenagem completa entre 3:15 e 3:45.'],
    tips: [],
  },
  {
    id: 'chemex-classico',
    method: 'chemex',
    name: 'Chemex — 500 ml',
    coffee: 30, water: 500,
    temp: [94, 96],
    time: [240, 300],
    clicks: [18, 21],
    filter: 'Papel Chemex (lado triplo voltado para o bico), bem enxaguado',
    pours: [
      { at: 0, frac: 0.12, label: 'Bloom — mexa para molhar tudo' },
      { at: 45, frac: 0.5, label: 'Despejo em espiral' },
      { at: 90, frac: 0.8, label: 'Despejo' },
      { at: 135, frac: 1.0, label: 'Último despejo' },
    ],
    marks: [{ at: 150, label: 'Gire a Chemex de leve para nivelar' }],
    steps: ['Drenagem completa entre 4:00 e 5:00.'],
    tips: ['O filtro grosso da Chemex é lento — moagem mais grossa que a do V60.'],
  },
  {
    id: 'clever-classico',
    method: 'clever',
    name: 'Clever Dripper — água primeiro',
    coffee: 18, water: 300,
    temp: [94, 98],
    time: [180, 240],
    clicks: [15, 18],
    filter: 'Papel Melitta 102/104 enxaguado',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje TODA a água e depois adicione o café' }],
    marks: [
      { at: 30, label: 'Mexa suavemente até todo o pó afundar' },
      { at: 120, label: 'Coloque o Clever sobre a xícara para drenar' },
    ],
    steps: [
      'Água antes do café evita que o pó entupa a válvula.',
      'Tampe durante a infusão para manter a temperatura.',
      'A drenagem termina entre 3:00 e 4:00.',
    ],
    tips: [],
  },
  {
    id: 'aeropress-hoffmann',
    method: 'aeropress',
    name: 'AeroPress — “Ultimate” (James Hoffmann)',
    coffee: 11, water: 200,
    temp: [95, 100],
    time: [165, 195],
    clicks: [11, 13],
    filter: 'Papel AeroPress',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água de uma vez' }],
    marks: [
      { at: 10, label: 'Encaixe o êmbolo ~1 cm para criar vácuo' },
      { at: 120, label: 'Gire a AeroPress suavemente' },
      { at: 150, label: 'Pressione devagar (~30 s) até o chiado' },
    ],
    steps: ['AeroPress na posição normal sobre a xícara, café dentro, e então a água.'],
    tips: ['Quer mais corpo? 15 g / 200 g, 1 clique mais grosso.'],
  },
  {
    id: 'aeropress-invertida',
    method: 'aeropress',
    name: 'AeroPress — invertida 1:15',
    coffee: 15, water: 225,
    temp: [85, 90],
    time: [120, 150],
    clicks: [13, 16],
    filter: 'Papel AeroPress enxaguado na tampa',
    pours: [
      { at: 0, frac: 0.2, label: 'Bloom — mexa 3 vezes' },
      { at: 30, frac: 1.0, label: 'Complete a água' },
    ],
    marks: [
      { at: 75, label: 'Mexa 3 vezes e encaixe a tampa com o filtro' },
      { at: 90, label: 'Vire sobre a xícara e pressione (~30 s)' },
    ],
    steps: ['Monte invertida: êmbolo encaixado ~2 cm, de cabeça para baixo na balança.'],
    tips: ['Água a 85–90 °C deixa a xícara mais doce e menos amarga.'],
  },
  {
    id: 'prensa-hoffmann',
    method: 'prensa',
    name: 'Prensa francesa — sem borra (James Hoffmann)',
    coffee: 30, water: 500,
    temp: [95, 100],
    time: [540, 720],
    clicks: [17, 20],
    filter: 'Tela metálica da prensa',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água rapidamente' }],
    marks: [
      { at: 240, label: 'Quebre a crosta, mexa de leve e retire a espuma' },
      { at: 540, label: 'Desça o êmbolo só até a superfície e sirva devagar' },
    ],
    steps: [
      'Não tampe durante a infusão.',
      'Depois de tirar a espuma, espere 5–8 min (quanto mais, mais limpo).',
      'Não pressione até o fundo; deixe o final na prensa.',
    ],
    tips: ['Lamacento? Espere mais antes de servir.'],
    sizes: [
      { label: '350 ml', coffee: 21, water: 350 },
      { label: '500 ml', coffee: 30, water: 500 },
      { label: '1 L', coffee: 60, water: 1000 },
    ],
  },
  {
    id: 'prensa-classica',
    method: 'prensa',
    name: 'Prensa francesa — clássica 4 min',
    coffee: 32, water: 480,
    temp: [93, 96],
    time: [240, 270],
    clicks: [19, 21],
    filter: 'Tela metálica da prensa',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água e mexa' }],
    marks: [{ at: 240, label: 'Pressione devagar (~20 s) e sirva tudo' }],
    steps: ['Tampe sem pressionar.', 'Sirva tudo de uma vez para não continuar extraindo.'],
    tips: [],
  },
  {
    id: 'moka-bialetti',
    method: 'moka',
    name: 'Moka Bialetti — clássica',
    coffee: 16, water: 150,
    temp: [90, 98],
    tempNote: 'Água quase fervendo na caldeira',
    time: [180, 300],
    clicks: [10, 12],
    filter: 'Funil metálico da moka',
    pours: [],
    marks: [],
    fixedSizes: true,
    steps: [
      'Encha a caldeira com água quase fervendo até logo ABAIXO da válvula.',
      'Encha o funil com café até a borda e nivele com o dedo — NÃO compacte.',
      'Limpe a rosca e monte usando um pano (a base está quente).',
      'Fogo médio-baixo, tampa aberta.',
      'Quando o café sair claro (cor de mel) ou começar a borbulhar, tire do fogo.',
      'Resfrie a base em água fria e mexa o café antes de servir.',
    ],
    tips: [
      'A dose é definida pelo funil: ajuste a moagem, não a quantidade.',
      'Amargo/queimado: fogo mais baixo, tire mais cedo, 1 clique mais grosso.',
    ],
    sizes: [
      { label: '1 xícara', coffee: 7, water: 60 },
      { label: '2 xícaras', coffee: 11, water: 100 },
      { label: '3 xícaras', coffee: 16, water: 150 },
      { label: '4 xícaras', coffee: 20, water: 190 },
      { label: '6 xícaras', coffee: 28, water: 280 },
      { label: '9 xícaras', coffee: 45, water: 450 },
    ],
  },
  {
    id: 'coldbrew-concentrado',
    method: 'coldbrew',
    name: 'Cold brew — concentrado 1:8',
    coffee: 100, water: 800,
    temp: [4, 22],
    tempNote: 'Água fria ou ambiente',
    time: [43200, 64800],
    clicks: [22, 25],
    filter: 'Filtro de papel (ou pano + papel) depois da infusão',
    pours: [{ at: 0, frac: 1.0, label: 'Adicione toda a água fria e mexa bem' }],
    marks: [],
    noTimer: true,
    steps: [
      'Tampe e leve à geladeira por 12–18 h.',
      'Coe em filtro de papel (ou pano + papel para ficar mais limpo).',
      'Sirva diluído 1:1 com água ou leite, sobre gelo. Dura ~1 semana na geladeira.',
    ],
    tips: ['Pronto para beber: use 1:15 e não dilua.'],
  },
];

/* Atributos de avaliação. `ideal` = valor desejado. */
const ATTRIBUTES = [
  { id: 'acidez', name: 'Acidez', min: 'Sem vida', mid: 'Brilhante', max: 'Azeda', ideal: 3 },
  { id: 'docura', name: 'Doçura', min: 'Nenhuma', mid: 'Média', max: 'Muito doce', ideal: 5 },
  { id: 'amargor', name: 'Amargor', min: 'Nenhum', mid: 'Leve', max: 'Muito amargo', ideal: 2 },
  { id: 'corpo', name: 'Corpo', min: 'Aguado', mid: 'Ideal', max: 'Pesado/lamacento', ideal: 3 },
  { id: 'intensidade', name: 'Intensidade', min: 'Fraco', mid: 'Ideal', max: 'Forte demais', ideal: 3 },
  { id: 'adstringencia', name: 'Adstringência', min: 'Limpa', mid: 'Leve', max: 'Seca a boca', ideal: 1 },
  { id: 'retrogosto', name: 'Retrogosto', min: 'Curto/ruim', mid: 'Médio', max: 'Longo/agradável', ideal: 5 },
];

const ROASTS = ['Clara', 'Média-clara', 'Média', 'Média-escura', 'Escura'];
const PROCESSES = ['Natural', 'Lavado', 'Cereja descascado (CD)', 'Honey', 'Fermentado / anaeróbico', 'Outro'];
