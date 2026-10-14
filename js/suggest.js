/*
 * Diagnóstico da extração a partir das notas sensoriais e do tempo real,
 * gerando sugestões concretas (cliques, temperatura, proporção) para a
 * próxima extração.
 */

function diagnose(log) {
  const r = log.ratings || {};
  const recipe = RECIPES.find((x) => x.id === log.recipeId);
  const method = log.method;
  const v = (k) => Number(r[k] || 3);

  let under = 0;
  let over = 0;
  const reasons = [];

  if (v('acidez') >= 4) { under += v('acidez') - 3; reasons.push('acidez alta/azeda'); }
  if (v('acidez') <= 1) { over += 0.5; reasons.push('acidez apagada'); }
  if (v('amargor') >= 4) { over += v('amargor') - 3; reasons.push('amargor elevado'); }
  if (v('adstringencia') >= 4) { over += (v('adstringencia') - 3) * 0.75; reasons.push('adstringência'); }
  if (v('docura') <= 2) {
    // Pouca doçura reforça o lado que já está pesando.
    if (under > over) under += 0.5; else if (over > under) over += 0.5;
    reasons.push('pouca doçura');
  }
  if (v('retrogosto') <= 2 && v('acidez') >= 4) under += 0.5;

  // Tempo real vs. faixa da receita (só para métodos de percolação, onde o
  // tempo depende da moagem).
  let timeNote = null;
  const percolation = ['v60', 'melitta', 'kalita', 'chemex'].includes(method);
  if (recipe && log.timeSec && percolation) {
    const [tmin, tmax] = recipe.time;
    if (log.timeSec > tmax + 20) {
      over += 1;
      timeNote = `Drenou em ${fmtTime(log.timeSec)}, acima da faixa (${fmtTime(tmin)}–${fmtTime(tmax)}): a moagem está fina demais para esta receita.`;
    } else if (log.timeSec < tmin - 20) {
      under += 1;
      timeNote = `Drenou em ${fmtTime(log.timeSec)}, abaixo da faixa (${fmtTime(tmin)}–${fmtTime(tmax)}): a moagem está grossa demais para esta receita.`;
    }
  }

  let diagnosis;
  let level; // good | under | over | uneven
  if (under >= 1.5 && over >= 1.5) {
    diagnosis = 'Extração irregular (canalização)';
    level = 'uneven';
  } else if (under - over >= 1) {
    diagnosis = 'Sub-extraído';
    level = 'under';
  } else if (over - under >= 1) {
    diagnosis = 'Sobre-extraído';
    level = 'over';
  } else {
    diagnosis = 'Extração equilibrada';
    level = 'good';
  }

  const actions = [];
  const next = {
    clicks: Number(log.clicks) || null,
    temp: Number(log.temp) || null,
    coffee: Number(log.coffee) || null,
    water: Number(log.water) || null,
  };
  const strength = Math.max(under, over);
  const step = strength >= 2.5 ? 2 : 1;

  if (level === 'under') {
    if (next.clicks) { next.clicks -= step; actions.push(`Moa ${step} clique${step > 1 ? 's' : ''} mais fino (${log.clicks} → ${next.clicks}).`); }
    if (next.temp && method !== 'moka' && method !== 'coldbrew' && next.temp < 99) {
      next.temp = Math.min(100, next.temp + 2);
      actions.push(`Aumente a temperatura da água para ~${next.temp} °C.`);
    }
    if (method === 'prensa' || method === 'clever' || method === 'aeropress') actions.push('Aumente o tempo de infusão em ~30 s.');
    if (method === 'coldbrew') actions.push('Deixe em infusão por mais 2–4 h.');
    if (percolation) actions.push('Faça despejos mais lentos ou adicione um despejo a mais.');
  } else if (level === 'over') {
    if (next.clicks) { next.clicks += step; actions.push(`Moa ${step} clique${step > 1 ? 's' : ''} mais grosso (${log.clicks} → ${next.clicks}).`); }
    if (next.temp && method !== 'moka' && method !== 'coldbrew' && next.temp > 88) {
      next.temp -= 2;
      actions.push(`Baixe a temperatura da água para ~${next.temp} °C.`);
    }
    if (method === 'moka') actions.push('Use fogo mais baixo e retire do fogo assim que o café clarear; resfrie a base.');
    if (method === 'prensa' || method === 'clever' || method === 'aeropress') actions.push('Reduza o tempo de infusão em ~30 s.');
    if (method === 'coldbrew') actions.push('Reduza a infusão em 2–4 h.');
    if (percolation) actions.push('Reduza a agitação (menos swirl/mexidas).');
  } else if (level === 'uneven') {
    actions.push('Mantenha a moagem e melhore a uniformidade da extração:');
    if (percolation) {
      actions.push('Bloom maior (3× o peso do café) e mexa/gire para molhar todo o pó.');
      actions.push('Despeje no centro, sem bater nas paredes do filtro; nivele a cama no final.');
    } else if (method === 'moka') {
      actions.push('Distribua o café sem compactar e sem deixar buracos; use fogo baixo e constante.');
    } else {
      actions.push('Mexa bem no início para molhar todo o pó por igual.');
    }
    actions.push('Peneire ou dê leves batidas no moedor para soltar finos retidos.');
  }

  // Intensidade → proporção (independente do nível de extração).
  if (method !== 'moka' && next.coffee && next.water) {
    const ratio = next.water / next.coffee;
    if (v('intensidade') <= 2 || (v('corpo') <= 1 && level === 'good')) {
      const newRatio = Math.max(10, ratio - 1);
      next.coffee = round1(next.water / newRatio);
      actions.push(`Café fraco: aumente a dose para ${fmtRatio(next.coffee)} g (1:${fmtRatio(ratio)} → 1:${fmtRatio(newRatio)}).`);
    } else if (v('intensidade') >= 4) {
      const newRatio = ratio + 1;
      next.coffee = round1(next.water / newRatio);
      actions.push(`Café forte demais: reduza a dose para ${fmtRatio(next.coffee)} g (1:${fmtRatio(ratio)} → 1:${fmtRatio(newRatio)}).`);
    }
  } else if (method === 'moka' && v('intensidade') >= 4) {
    actions.push('Moka forte demais: dilua com um pouco de água quente na xícara (estilo “americano”).');
  }

  if (v('corpo') >= 5) {
    if (method === 'prensa') actions.push('Corpo lamacento: espere mais antes de servir e não pressione até o fundo.');
    else if (method !== 'moka') actions.push('Corpo pesado: experimente um filtro de papel ou moagem 1 clique mais grossa.');
  }

  if (timeNote) actions.unshift(timeNote);

  const score = Number(log.score) || 0;
  if (level === 'good' && actions.length === 0) {
    actions.push(score >= 8
      ? 'Excelente! Repita exatamente os mesmos parâmetros — essa é sua receita de referência para este grão.'
      : 'Extração equilibrada. Para explorar: 1 clique mais fino realça doçura e corpo; 1 mais grosso deixa mais limpo e leve.');
  }

  return { diagnosis, level, reasons, actions, next };
}

function round1(n) { return Math.round(n * 10) / 10; }
function fmtRatio(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
function fmtTime(sec) {
  sec = Math.round(sec);
  if (sec >= 3600) {
    const h = sec / 3600;
    return `${(Math.round(h * 10) / 10).toString().replace('.', ',')} h`;
  }
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
function parseTime(str) {
  if (!str) return null;
  str = String(str).trim();
  if (/^\d+:\d{1,2}$/.test(str)) {
    const [m, s] = str.split(':').map(Number);
    return m * 60 + s;
  }
  if (/^\d+$/.test(str)) return Number(str);
  return null;
}
