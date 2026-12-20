const catalog = window.CATALOG;
const state = { query: "", category: "all", sort: "featured" };

const categories = [
  { id: "all", label: "全部" },
  { id: "packs", label: "补充包" },
  { id: "boxes", label: "礼盒" },
  { id: "tins", label: "铁盒" },
  { id: "posters", label: "海报盒" }
];

const tones = {
  leaf: ["#d7e3c8", "#2f5a38"],
  moss: ["#d5ddd0", "#31483a"],
  clay: ["#ead7c4", "#7a4328"],
  copper: ["#e7d3c4", "#8a4524"],
  ink: ["#ddd8cf", "#24312c"],
  ember: ["#efd0c4", "#8d341f"],
  tide: ["#d3e0e4", "#245066"],
  gold: ["#efe3c4", "#7a5a1e"],
  rose: ["#ead7dc", "#7a3d4c"]
};

function artSvg(product) {
  const [fill, ink] = tones[product.tone] || tones.ink;
  const shapes = {
    pack: `<rect x="46" y="18" width="56" height="112" rx="4" fill="${fill}" stroke="${ink}" stroke-width="3"/><path d="M46 40h56" stroke="${ink}" stroke-width="3"/><rect x="58" y="56" width="32" height="46" fill="none" stroke="${ink}" stroke-width="2"/>`,
    bundle: `<rect x="28" y="34" width="40" height="84" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><rect x="54" y="26" width="40" height="84" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><rect x="80" y="40" width="40" height="84" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/>`,
    box: `<rect x="30" y="42" width="88" height="70" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><path d="M30 62h88" stroke="${ink}" stroke-width="3"/><rect x="64" y="48" width="20" height="8" fill="${ink}"/>`,
    etb: `<rect x="24" y="36" width="100" height="78" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><rect x="36" y="50" width="76" height="40" fill="none" stroke="${ink}" stroke-width="2"/><path d="M24 98h100" stroke="${ink}" stroke-width="3"/>`,
    tin: `<ellipse cx="74" cy="46" rx="40" ry="14" fill="${fill}" stroke="${ink}" stroke-width="3"/><path d="M34 46v52c0 8 18 14 40 14s40-6 40-14V46" fill="${fill}" stroke="${ink}" stroke-width="3"/><ellipse cx="74" cy="46" rx="28" ry="8" fill="none" stroke="${ink}" stroke-width="2"/>`,
    poster: `<rect x="38" y="22" width="72" height="104" rx="2" fill="${fill}" stroke="${ink}" stroke-width="3"/><rect x="50" y="36" width="48" height="62" fill="none" stroke="${ink}" stroke-width="2"/><path d="M50 110h48" stroke="${ink}" stroke-width="2"/>`,
    display: `<rect x="22" y="48" width="104" height="64" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><rect x="34" y="34" width="28" height="22" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="60" y="28" width="28" height="22" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="86" y="34" width="28" height="22" fill="${fill}" stroke="${ink}" stroke-width="2"/>`
  };

  return `<svg viewBox="0 0 148 148" aria-hidden="true">${shapes[product.art] || shapes.box}</svg>`;
}

function money(value) {
  return `RM ${value.toLocaleString("en-MY")}`;
}

function filteredProducts() {
  const query = state.query.trim().toLowerCase();
  const items = catalog.products.filter((product) => {
    const haystack = [product.name, product.nameZh, product.category, ...(product.contents || [])]
      .join(" ")
      .toLowerCase();
    const matchQuery = !query || haystack.includes(query);
    const matchCategory = state.category === "all" || product.category === state.category;
    return matchQuery && matchCategory;
  });

  return items.sort((a, b) => {
    if (state.sort === "price-asc") return a.price - b.price;
    if (state.sort === "price-desc") return b.price - a.price;
    if (state.sort === "packs") return b.packs - a.packs;
    return 0;
  });
}

function renderStats() {
  const prices = catalog.products.map((product) => product.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  document.getElementById("hero-stats").innerHTML = `
    <div class="stat"><b>${catalog.products.length}</b><span>件密封商品</span></div>
    <div class="stat"><b>${money(min)} 起</b><span>当前最低参考价</span></div>
    <div class="stat"><b>${money(max)}</b><span>当前最高参考价</span></div>
  `;
}

function renderFilters() {
  document.getElementById("filters").innerHTML = categories
    .map((category) => `
      <button type="button" role="tab" data-category="${category.id}" aria-selected="${state.category === category.id}">
        ${category.label}
      </button>
    `)
    .join("");
}

function renderGrid() {
  const products = filteredProducts();
  document.getElementById("result-line").textContent = `显示 ${products.length} 件商品`;
  const grid = document.getElementById("grid");

  if (!products.length) {
    grid.innerHTML = `<p class="empty">没有符合条件的商品。</p>`;
    return;
  }

  grid.innerHTML = products
    .map((product) => `
      <button class="card" type="button" data-id="${product.id}">
        <div class="art">${artSvg(product)}</div>
        <div class="card-body">
          <p class="meta">${product.nameZh} · ${product.id === "mini-display" ? "整箱" : product.packs + " 包"}</p>
          <h3>${product.name}</h3>
          <div class="price-row">
            <span class="price">${product.priceText}</span>
            <span class="tag">${product.status}</span>
          </div>
          <p class="source">${product.source}</p>
        </div>
      </button>
    `)
    .join("");
}

function renderTable() {
  document.getElementById("price-body").innerHTML = catalog.products
    .map((product) => `
      <tr>
        <td>${product.nameZh}<br /><span class="source">${product.name}</span></td>
        <td>${product.packs}</td>
        <td>${product.priceText}</td>
        <td>${product.status}</td>
        <td>${product.source}</td>
      </tr>
    `)
    .join("");
}

function openDetail(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  document.getElementById("detail-body").innerHTML = `
    <div class="detail-body">
      <div class="art">${artSvg(product)}</div>
      <div>
        <p class="meta">${product.nameZh}</p>
        <h2>${product.name}</h2>
        <p class="price">${product.priceText}</p>
        <p>${product.status} · ${product.source}</p>
        <ul>${product.contents.map((item) => `<li>${item}</li>`).join("")}</ul>
        <p class="source">${product.note}</p>
        <p class="source"><a href="${product.sourceUrl}" target="_blank" rel="noreferrer">查看来源页面</a></p>
      </div>
    </div>
  `;
  document.getElementById("detail").showModal();
}

function render() {
  renderFilters();
  renderGrid();
}

document.getElementById("search").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderGrid();
});

document.getElementById("sort").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderGrid();
});

document.getElementById("filters").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  render();
});

document.getElementById("grid").addEventListener("click", (event) => {
  const card = event.target.closest("[data-id]");
  if (card) openDetail(card.dataset.id);
});

renderStats();
renderTable();
render();
