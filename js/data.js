/*
 * Dados de métodos, faixas de moagem (Timemore C3) e receitas.
 *
 * Cliques contados a partir do zero (mós totalmente fechadas, girando no
 * sentido anti-horário). Valores de referência para o Timemore C3 / C3S
 * padrão — cada moedor e cada café variam, por isso o app permite salvar
 * o seu próprio ajuste por método.
 *
 * Despejos: `frac` = fração acumulada da água (quente) na balança ao fim do
 * despejo; `at` = segundos desde o início.
 */

const GRINDER = {
  name: 'Timemore C3',
  maxClicks: 36,
  zones: [
    { from: 1, to: 6, label: 'Muito fino', note: 'Turco — o C3 não alcança bem' },
    { from: 7, to: 12, label: 'Fino', note: 'Moka / espresso (limite do C3)' },
    { from: 12, to: 16, label: 'Médio-fino', note: 'AeroPress, V60 gelado' },
    { from: 15, to: 20, label: 'Médio', note: 'V60, Kalita, Melitta, Clever' },
    { from: 20, to: 25, label: 'Médio-grosso', note: 'Chemex, 4:6, lotes grandes' },
    { from: 24, to: 36, label: 'Grosso', note: 'Prensa francesa, cold brew' },
  ],
};

const METHODS = [
  { id: 'v60', name: 'Hario V60', emoji: '🔻', type: 'Filtrado', clicks: [14, 18] },
  { id: 'melitta', name: 'Melitta', emoji: '🔺', type: 'Filtrado', clicks: [16, 20] },
  { id: 'kalita', name: 'Kalita Wave', emoji: '〰️', type: 'Filtrado', clicks: [16, 19] },
  { id: 'chemex', name: 'Chemex', emoji: '⏳', type: 'Filtrado', clicks: [20, 25] },
  { id: 'clever', name: 'Clever Dripper', emoji: '🫖', type: 'Imersão + filtro', clicks: [17, 21] },
  { id: 'aeropress', name: 'AeroPress', emoji: '💉', type: 'Imersão + pressão', clicks: [11, 15] },
  { id: 'prensa', name: 'Prensa francesa', emoji: '🧪', type: 'Imersão', clicks: [24, 30] },
  { id: 'moka', name: 'Moka Bialetti', emoji: '🔥', type: 'Pressão (fogão)', clicks: [8, 12] },
  { id: 'coldbrew', name: 'Cold brew', emoji: '🧊', type: 'Imersão a frio', clicks: [28, 34] },
];

const RECIPES = [
  {
    id: 'v60-hoffmann',
    method: 'v60',
    name: 'V60 — 1 xícara (James Hoffmann)',
    coffee: 15, water: 250,
    temp: [93, 96],
    time: [165, 195],
    clicks: [15, 17],
    filter: 'Papel V60 01/02 enxaguado com água quente',
    pours: [
      { at: 0, frac: 0.2, label: 'Bloom — molhe todo o pó e gire o V60 suavemente' },
      { at: 45, frac: 0.4, label: '2º despejo, em espiral no centro' },
      { at: 70, frac: 0.6, label: '3º despejo' },
      { at: 80, frac: 0.8, label: '4º despejo' },
      { at: 90, frac: 1.0, label: '5º despejo — final' },
    ],
    steps: [
      'Ao fim do último despejo, mexa uma vez com a colher no sentido horário e outra anti-horário.',
      'Dê um giro (swirl) leve no V60 para nivelar a cama de café.',
      'Deixe drenar. A cama deve terminar plana, por volta de 2:45–3:15.',
    ],
    tips: [
      'Drenou muito rápido (< 2:30)? Feche 1 clique. Muito lento (> 3:30)? Abra 1 clique.',
    ],
    sizes: [
      { label: '1 xícara', coffee: 15, water: 250 },
      { label: '2 xícaras', coffee: 25, water: 420 },
    ],
  },
  {
    id: 'v60-46',
    method: 'v60',
    name: 'V60 — Método 4:6 (Tetsu Kasuya)',
    coffee: 20, water: 300,
    temp: [90, 93],
    time: [195, 225],
    clicks: [21, 24],
    filter: 'Papel V60 02 enxaguado',
    pours: [
      { at: 0, frac: 0.2, label: '1º (40% iniciais controlam doçura/acidez)' },
      { at: 45, frac: 0.4, label: '2º — menor no 1º = mais doce; maior = mais ácido' },
      { at: 90, frac: 0.6, label: '3º (60% finais controlam a intensidade)' },
      { at: 135, frac: 0.8, label: '4º' },
      { at: 180, frac: 1.0, label: '5º — final' },
    ],
    steps: [
      'Cada despejo é rápido e no centro; espere drenar antes do próximo.',
      'Retire o V60 aos ~3:30 mesmo que ainda haja um pouco de água.',
    ],
    tips: [
      'Mais forte: divida os 60% finais em 3 despejos. Mais leve: em 1 despejo só.',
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
    clicks: [13, 15],
    filter: 'Papel V60 02 enxaguado (descarte a água antes de pôr o gelo)',
    pours: [
      { at: 0, frac: 0.25, label: 'Bloom' },
      { at: 45, frac: 0.6, label: '2º despejo' },
      { at: 90, frac: 1.0, label: '3º despejo — final' },
    ],
    steps: [
      'Coloque o gelo na jarra ANTES de começar e tare a balança com o café no V60.',
      'Os valores dos despejos já consideram só a água quente.',
      'Ao terminar, gire a jarra até o gelo derreter quase todo e sirva sobre gelo novo.',
    ],
    tips: ['Moagem um pouco mais fina compensa a menor quantidade de água quente.'],
  },
  {
    id: 'melitta-classico',
    method: 'melitta',
    name: 'Melitta 102 — clássico em pulsos',
    coffee: 20, water: 320,
    temp: [92, 95],
    time: [210, 270],
    clicks: [17, 20],
    filter: 'Papel Melitta 102 com as costuras dobradas, enxaguado',
    pours: [
      { at: 0, frac: 0.125, label: 'Bloom — molhe todo o pó' },
      { at: 35, frac: 0.5, label: '2º despejo, lento em espiral' },
      { at: 90, frac: 0.75, label: '3º despejo' },
      { at: 130, frac: 1.0, label: '4º despejo — final' },
    ],
    steps: [
      'A Melitta tem furos pequenos e drena devagar: evite despejar nas paredes.',
      'Termine de drenar por volta de 3:30–4:30.',
    ],
    tips: ['Se passar de 5:00, abra 2 cliques — o filtro Melitta entope com finos.'],
    sizes: [
      { label: '1 xícara', coffee: 15, water: 240 },
      { label: '2 xícaras', coffee: 20, water: 320 },
      { label: '3 xícaras', coffee: 30, water: 480 },
    ],
  },
  {
    id: 'kalita-185',
    method: 'kalita',
    name: 'Kalita Wave 185 — 5 despejos',
    coffee: 20, water: 320,
    temp: [92, 95],
    time: [195, 225],
    clicks: [16, 19],
    filter: 'Papel Wave 185 (não amasse as ondas)',
    pours: [
      { at: 0, frac: 0.16, label: 'Bloom' },
      { at: 40, frac: 0.375, label: '2º despejo' },
      { at: 70, frac: 0.625, label: '3º despejo' },
      { at: 100, frac: 0.84, label: '4º despejo' },
      { at: 130, frac: 1.0, label: '5º despejo — final' },
    ],
    steps: ['Despejos pequenos e em círculos no centro.', 'Drenagem total por volta de 3:15–3:45.'],
    tips: [],
  },
  {
    id: 'chemex-classico',
    method: 'chemex',
    name: 'Chemex — 500 ml',
    coffee: 30, water: 500,
    temp: [94, 96],
    time: [240, 300],
    clicks: [21, 25],
    filter: 'Papel Chemex (lado triplo voltado para o bico), bem enxaguado',
    pours: [
      { at: 0, frac: 0.15, label: 'Bloom — mexa para molhar tudo' },
      { at: 45, frac: 0.5, label: '2º despejo, em espiral' },
      { at: 105, frac: 0.8, label: '3º despejo' },
      { at: 150, frac: 1.0, label: '4º despejo — final' },
    ],
    steps: ['Dê um giro leve na Chemex após o último despejo.', 'Drenagem total entre 4:00 e 5:00.'],
    tips: ['O filtro grosso da Chemex retém mais óleo — moagem mais grossa que a do V60.'],
  },
  {
    id: 'clever-classico',
    method: 'clever',
    name: 'Clever Dripper — água primeiro',
    coffee: 20, water: 320,
    temp: [94, 98],
    time: [180, 210],
    clicks: [18, 21],
    filter: 'Papel Melitta 102/104 enxaguado',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje TODA a água e depois adicione o café' }],
    steps: [
      'Mexa suavemente até todo o pó afundar.',
      'Aos 2:00, mexa de leve e coloque o Clever sobre a xícara para drenar.',
      'Drenagem termina perto de 3:00–3:30.',
    ],
    tips: ['Água antes do café evita que o pó entupa a válvula.'],
  },
  {
    id: 'aeropress-hoffmann',
    method: 'aeropress',
    name: 'AeroPress — “Ultimate” (Hoffmann)',
    coffee: 11, water: 200,
    temp: [96, 100],
    time: [165, 195],
    clicks: [11, 14],
    filter: 'Papel AeroPress (não precisa enxaguar)',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água de uma vez' }],
    steps: [
      'AeroPress na posição normal sobre a xícara, café dentro.',
      'Após despejar, encaixe o êmbolo ~1 cm para criar vácuo e segurar o líquido.',
      'Aos 2:00, segure tudo e dê um giro leve.',
      'Aos 2:30, pressione devagar por ~30 s. Pare ao ouvir o chiado.',
    ],
    tips: ['Prefere mais corpo? 15 g / 200 g e 12 cliques.'],
    sizes: [
      { label: 'Leve', coffee: 11, water: 200 },
      { label: 'Encorpado', coffee: 15, water: 200 },
    ],
  },
  {
    id: 'prensa-hoffmann',
    method: 'prensa',
    name: 'Prensa francesa — sem borra (Hoffmann)',
    coffee: 30, water: 500,
    temp: [96, 100],
    time: [540, 720],
    clicks: [24, 28],
    filter: 'Tela metálica da prensa',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água rapidamente' }],
    steps: [
      'Aos 4:00, quebre a crosta com uma colher e mexa levemente.',
      'Retire a espuma e as partículas que flutuam com duas colheres.',
      'Espere mais 5–8 min (quanto mais, mais limpo).',
      'Encaixe a tampa e desça o êmbolo só até a superfície — não pressione.',
      'Sirva devagar, deixando o final na prensa.',
    ],
    tips: ['Lamacento? Espere mais antes de servir, não aperte o êmbolo até o fundo.'],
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
    coffee: 30, water: 480,
    temp: [93, 96],
    time: [240, 270],
    clicks: [26, 30],
    filter: 'Tela metálica da prensa',
    pours: [{ at: 0, frac: 1.0, label: 'Despeje toda a água e mexa' }],
    steps: [
      'Tampe sem pressionar e espere até 4:00.',
      'Pressione devagar (~20 s) e sirva tudo de uma vez para não continuar extraindo.',
    ],
    tips: [],
  },
  {
    id: 'moka-bialetti',
    method: 'moka',
    name: 'Moka Bialetti — clássica',
    coffee: 16, water: 150,
    temp: [70, 80],
    tempNote: 'Água pré-aquecida na caldeira',
    time: [240, 360],
    clicks: [9, 11],
    filter: 'Funil/cesto metálico da moka',
    pours: [],
    fixedSizes: true,
    steps: [
      'Aqueça água e encha a caldeira até logo ABAIXO da válvula de segurança.',
      'Encha o cesto com café até a borda, nivele com o dedo — NÃO compacte.',
      'Limpe a rosca, monte a moka com um pano (a base está quente).',
      'Fogo médio-baixo, tampa aberta.',
      'Quando o café sair cor de mel/claro ou começar a borbulhar, tire do fogo.',
      'Resfrie a base em água fria para parar a extração e mexa o café antes de servir.',
    ],
    tips: [
      'Na moka a dose é definida pelo cesto: mude a moagem, não a quantidade.',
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
    tempNote: 'Água fria / ambiente',
    time: [43200, 64800],
    clicks: [28, 32],
    filter: 'Filtro de papel ou pano após a infusão',
    pours: [{ at: 0, frac: 1.0, label: 'Adicione toda a água fria e mexa bem' }],
    steps: [
      'Tampe e leve à geladeira por 12–18 h.',
      'Coe em filtro de papel (ou pano + papel para ficar mais limpo).',
      'Sirva diluído 1:1 com água ou leite, sobre gelo. Dura ~1 semana na geladeira.',
    ],
    tips: ['Para pronto para beber, use 1:15 e não dilua.'],
  },
];

/* Atributos de avaliação. `ideal` = valor desejado (balança no meio ou topo). */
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
