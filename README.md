# ☕ Café Especial

App web (PWA) para café especial em casa:

- **Receitas** por método — V60 (Hoffmann, 4:6, gelado), Melitta, Kalita Wave, Chemex, Clever, AeroPress, Prensa francesa, Moka Bialetti e Cold brew — com gramas de café e água, proporção, temperatura, tempo total, quantidade de despejos e a tabela de despejos (tempo + peso acumulado na balança).
- **Ajuste de quantidades**: altere café, água ou proporção (mantendo ou não a proporção) e todos os despejos são recalculados. Tamanhos prontos (ex.: moka de 1 a 9 xícaras).
- **Moedor Timemore C3**: faixa de cliques para cada método, mostrador visual e seu ajuste salvo por método (aparece nas receitas).
- **Registros**: data, método, receita, grão (nome, torrefação, origem, variedade, processo, torra, data de torra), parâmetros usados e avaliação de acidez, doçura, amargor, corpo, intensidade, adstringência, retrogosto + nota geral.
- **Sugestões automáticas**: cada registro recebe um diagnóstico (sub-extraído, sobre-extraído, irregular ou equilibrado) com sugestões concretas para a próxima extração (cliques, temperatura, dose). O botão “Preparar de novo com as sugestões” já preenche os novos valores, e a página mostra a evolução do mesmo grão no mesmo método.
- **Backup** em JSON (exportar/importar). Os dados ficam salvos no próprio aparelho (localStorage).

Sem build, sem dependências: HTML + CSS + JavaScript puro. Funciona offline e pode ser instalado na tela inicial do celular (“Adicionar à tela de início”).

> Cliques contados a partir do zero (mós totalmente fechadas). Valores de referência para o C3/C3S — calibre pelo sabor e pelo tempo de drenagem e salve seu ajuste na aba **Moedor**.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar

### Vercel
1. Em [vercel.com/new](https://vercel.com/new), importe o repositório `cofee_app`.
2. Framework preset: **Other**. Sem comando de build; diretório de saída: raiz (`./`).
3. Deploy. Cada push na branch configurada publica de novo automaticamente.

### GitHub Pages
1. No repositório: **Settings → Pages**.
2. Source: **Deploy from a branch** → escolha a branch (ex.: `main`) e a pasta `/ (root)`.
3. O app fica em `https://<usuario>.github.io/cofee_app/`.

## Estrutura

```
index.html            # layout + navegação
css/style.css         # tema claro/escuro, mobile-first
js/data.js            # métodos, faixas do C3, receitas e atributos de avaliação
js/suggest.js         # diagnóstico da extração e sugestões
js/app.js             # telas, roteador e armazenamento
sw.js, manifest.webmanifest, icons/   # PWA / offline
```

Para adicionar ou editar receitas, edite `js/data.js`.
