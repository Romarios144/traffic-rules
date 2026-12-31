const state = {
  screen: 'home', // home | categories | signs | theory
  groupId: null,
  openTopics: new Set(),
  selectedVariants: {}
};

const appEl = document.getElementById('app');

function esc(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderHome() {
  return `
    <section class="hero">
      <h1>ПДД</h1>
      <div class="stack">
        <button class="btn btn-primary" data-go="categories">Знаки</button>
        <button class="btn" data-go="theory">Теория</button>
      </div>
    </section>
  `;
}

function renderCategories() {
  return `
    <div class="topbar">
      <button class="btn" data-go="home">← Назад</button>
      <h2>Знаки</h2>
    </div>
    <div class="stack">
      ${GROUPS.map((g) => {
    const count = SIGNS.filter((s) => s.group === g.id).length;
    return `
          <button class="cat-row" style="--group-color:${g.color}" data-group="${g.id}">
            <span>
              <strong>${esc(g.title)}</strong><br>
              <span class="muted">${esc(g.desc)}</span>
            </span>
            <span class="muted">${count} →</span>
          </button>
        `;
  }).join('')}
    </div>
  `;
}

function renderSignRow(sign, groupColor, signIdx) {
  const variants = Array.isArray(sign.variants) && sign.variants.length ? sign.variants : null;
  const activeIdx = variants ? (state.selectedVariants[signIdx] ?? 0) : 0;
  const activeVariant = variants ? variants[activeIdx] : null;
  const imgSrc = activeVariant ? activeVariant.image : sign.image;
  const numText = activeVariant ? `${activeVariant.number} (${activeVariant.label})` : sign.number;

  return `
    <article class="sign-row" style="--group-color:${groupColor}">
      <img class="sign-thumb" src="${esc(imgSrc)}" alt="${esc(sign.title)}" loading="lazy">
      <div class="sign-body">
        <div class="sign-meta">№ ${esc(numText)}</div>
        <h3 class="sign-title">${esc(sign.title)}</h3>
        <p class="muted">${esc(sign.short)}</p>
        <div class="sign-meta">Где: ${esc(sign.details)}</div>
        ${variants ? `
          <div class="variants">
            ${variants.map((v, i) => `
              <button
                type="button"
                class="variant-chip ${i === activeIdx ? 'is-active' : ''}"
                data-variant="${signIdx}:${i}"
              >${esc(v.number)} · ${esc(v.label)}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </article>
  `;
}

function renderSigns() {
  const group = GROUPS.find((g) => g.id === state.groupId) || GROUPS[0];
  const list = SIGNS
    .map((s, idx) => ({ s, idx }))
    .filter(({ s }) => s.group === group.id);

  return `
    <div class="topbar">
      <button class="btn" data-go="categories">← Категории</button>
      <h2>${esc(group.title)}</h2>
    </div>
    <div class="stack">
      ${list.length
    ? list.map(({ s, idx }) => renderSignRow(s, group.color, idx)).join('')
    : '<p class="muted">Знаков в категории пока нет</p>'}
    </div>
  `;
}

function renderTheory() {
  return `
    <div class="topbar">
      <button class="btn" data-go="home">← Назад</button>
      <h2>Теория</h2>
    </div>
    <div class="stack">
      ${THEORY_TOPICS.map((t) => {
    const isOpen = state.openTopics.has(t.id);
    return `
          <div class="accordion-item">
            <button class="accordion-trigger" type="button" aria-expanded="${isOpen}" data-topic="${t.id}">
              <span>${esc(t.title)}</span>
              <span>${isOpen ? '−' : '+'}</span>
            </button>
            ${isOpen ? `
              <div class="accordion-panel">
                <ul>${t.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
              </div>
            ` : ''}
          </div>
        `;
  }).join('')}
    </div>
  `;
}

function render() {
  let html = '';
  if (state.screen === 'categories') html = renderCategories();
  else if (state.screen === 'signs') html = renderSigns();
  else if (state.screen === 'theory') html = renderTheory();
  else html = renderHome();

  appEl.innerHTML = `<main>${html}</main>`;
}

appEl.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) {
    state.screen = go.dataset.go;
    render();
    return;
  }
  const groupBtn = e.target.closest('[data-group]');
  if (groupBtn) {
    state.groupId = groupBtn.dataset.group;
    state.screen = 'signs';
    render();
    return;
  }
  const variantBtn = e.target.closest('[data-variant]');
  if (variantBtn) {
    const [signIdx, varIdx] = variantBtn.dataset.variant.split(':').map(Number);
    state.selectedVariants[signIdx] = varIdx;
    render();
    return;
  }
  const topicBtn = e.target.closest('[data-topic]');
  if (topicBtn) {
    const id = topicBtn.dataset.topic;
    if (state.openTopics.has(id)) state.openTopics.delete(id);
    else state.openTopics.add(id);
    render();
  }
});

render();