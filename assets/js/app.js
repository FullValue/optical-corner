/* =========================================================
   OPTICAL CORNER — scripts communs
   En-tête + méga menu, menu mobile, recherche, favoris,
   panier, essayage virtuel (MediaPipe Face Landmarker).
   ========================================================= */
(function () {
  "use strict";
  const OC = (window.OC = window.OC || {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  OC.$ = $; OC.$$ = $$;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  OC.esc = esc;

  /* ---------------- Données ---------------- */
  const P = window.OC_PRODUCTS || [];
  // Catalogue Visiofactory : images reconstituées depuis le CDN (identifiants + nom de fichier)
  const VF = "https://cdn1.visiofactory.com/";
  P.forEach((p) => p.colors.forEach((c) => { if (c.im && !c.i) c.i = c.im.map((id) => `${VF}${id}-thickbox/${c.s}.jpg`); }));
  // Les captures d'écran (fond non détourable) passent après les vrais packshots
  P.forEach((p) => p.colors.forEach((c) => {
    const good = c.i.filter((f) => !/^Capture/i.test(f)), bad = c.i.filter((f) => /^Capture/i.test(f));
    if (good.length) c.i = [...good, ...bad];
  }));
  P.forEach((p) => { const ok = p.colors.filter((c) => !/^Capture/i.test(c.i[0])); if (ok.length) p.colors = [...ok, ...p.colors.filter((c) => !ok.includes(c))]; });
  OC.products = P;
  OC.byId = (id) => P.find((p) => p.id === +id);
  OC.img = (file, w = 800) => /^https?:/.test(file) ? (file.includes("cdn.shopify") ? file + "?width=" + w : file) : (window.OC_IMG || "https://cdn.shopify.com/s/files/1/1002/4802/7462/files/") + file + "?width=" + w;
  OC.isVF = (url) => String(url).startsWith(VF);
  // Image de face d'un coloris (2e photo Visiofactory, 1re sinon)
  OC.frontImg = (c) => (c.im && c.i[1]) || c.i[0];
  OC.price = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  OC.brands = [...new Set(P.map((p) => p.b))].sort((a, b) => a.localeCompare(b, "fr"));
  OC.url = (o) => "collection.html?" + new URLSearchParams(o).toString();
  OC.pUrl = (p, ci = 0) => `produit.html?id=${p.id}${ci ? "&c=" + ci : ""}`;
  OC.brandLabel = (b) => ({ "DIOR": "Dior", "CELINE": "Celine", "MAYBACH": "Maybach", "Tiffany & Co": "Tiffany & Co.", "T HENRI": "T Henri" }[b] || b);
  // Logos officiels des maisons (assets/img/brands). Sans fichier : nom en texte.
  OC.LOGOS = {
    "Alexander McQueen": "alexander-mcqueen.svg", "Balenciaga": "balenciaga.svg", "Balmain": "balmain.svg", "Bottega Veneta": "bottega-veneta.svg",
    "Burberry": "burberry.svg", "Bvlgari": "bvlgari.svg", "CELINE": "celine.svg", "Chloé": "chloe.svg", "DIOR": "dior.svg",
    "Dolce&Gabbana": "dolce-gabbana.svg", "Fendi": "fendi.svg", "Fred": "fred.png", "Givenchy": "givenchy.svg", "Gucci": "gucci.svg",
    "MAYBACH": "maybach.png", "Miu Miu": "miu-miu.svg", "Montblanc": "montblanc.svg", "Moscot": "moscot.png", "Mykita": "mykita.png",
    "Oliver Peoples": "oliver-peoples.svg", "Persol": "persol.svg", "Prada": "prada.svg", "Ray-Ban": "ray-ban.svg",
    "Saint Laurent": "saint-laurent.svg", "Tiffany & Co": "tiffany.svg", "Tom Ford": "tom-ford.svg", "Valentino": "valentino.svg", "Versace": "versace.svg",
  };
  OC.logo = (b, cls = "") => OC.LOGOS[b]
    ? `<img class="brand-logo ${cls}" src="assets/img/brands/${OC.LOGOS[b]}" alt="${esc(OC.brandLabel(b))}" loading="lazy">`
    : `<span class="brand-word ${cls}">${esc(OC.brandLabel(b))}</span>`;

  const COLORS = [
    [/noir|black|onyx/i, "#141414"], [/havan|écaille|ecaille|tortoise|tokyo/i, "#6b4428"], [/or rose|rose gold/i, "#c99a86"],
    [/doré|dore|or\b|gold|champagne/i, "#c9a65e"], [/argent|silver|palladium|ruthénium|ruthenium/i, "#bdbdbd"],
    [/gun|anthracite/i, "#4a4a4a"], [/gris|grey|gray/i, "#8c8c8c"], [/brun|marron|brown|chocolat|tabac/i, "#5a3a24"],
    [/beige|nude|sable|miel|honey|caramel|camel/i, "#cfb48c"], [/transparent|cristal|crystal|clear/i, "#ece9e3"],
    [/bleu|blue|navy|marine/i, "#2f3e66"], [/vert|green|olive|kaki/i, "#4b5d43"], [/bordeaux|burgundy|rouge|red/i, "#7a1f2b"],
    [/rose|pink/i, "#e0a9b0"], [/violet|purple|lilas|mauve/i, "#6b4a7a"], [/jaune|yellow/i, "#dcbc4a"],
    [/orange/i, "#d07a3a"], [/blanc|white|ivoire|ivory/i, "#f6f4ef"],
  ];
  OC.colorHex = (n) => { for (const [re, c] of COLORS) if (re.test(n)) return c; return "#a49b8e"; };

  /* ---------------- Icônes ---------------- */
  const sv = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  OC.icon = {
    search: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.6-4.6"/>'),
    bag: sv('<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 016 0v1.5"/>'),
    heart: sv('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z"/>'),
    menu: sv('<path d="M4 9h16M4 15h16"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    arrowR: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowL: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    filter: sv('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    camera: sv('<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3V19H4z"/><circle cx="12" cy="13.3" r="3.4"/>'),
    face: sv('<path d="M7 9.5h4M13 9.5h4"/><circle cx="8.5" cy="10" r="2.6"/><circle cx="15.5" cy="10" r="2.6"/><path d="M11.1 10h1.8M3 9.5l2.9-.5M21 9.5l-2.9-.5"/>'),
    upload: sv('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>'),
    truck: sv('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    shield: sv('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'),
    eye: sv('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
    store: sv('<path d="M4 9.5V20h16V9.5M3 9.5l2-5h14l2 5z"/><path d="M9.5 20v-5.5h5V20"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    shot: sv('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4"/>'),
    refresh: sv('<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>'),
  };

  /* ------- Formes de monture, dessinées au triple trait du logo ------- */
  const LENS = {
    "Ronde": '<circle cx="33" cy="26" r="16"/>',
    "Ovale": '<ellipse cx="33" cy="26" rx="19" ry="13"/>',
    "Rectangle": '<rect x="13" y="15" width="40" height="23" rx="6"/>',
    "Carrée": '<rect x="15" y="9" width="36" height="33" rx="8"/>',
    "Aviateur": '<path d="M13 15c6-4 28-4 38 0 2 9-2 23-14 24-12 1-25-11-24-24z"/>',
    "Papillon": '<path d="M12 12c10 0 28 0 39 4 0 12-5 22-17 22S13 28 12 12z"/>',
    "Géométrique": '<path d="M24 9h18l10 17-10 15H24L14 26z"/>',
    "Masque": '<path d="M10 14c15-4 85-4 100 0 1 12-6 24-20 24-12 0-16-9-30-9s-18 9-30 9c-14 0-21-12-20-24z"/>',
  };
  OC.shapeSVG = (name) => {
    const lens = LENS[name] || LENS["Ronde"];
    const bridge = name === "Masque" ? "" : '<path d="M51 22c4-4 14-4 18 0"/>';
    const one = name === "Masque" ? lens : `${lens}<g transform="translate(120 0) scale(-1 1)">${lens}</g>`;
    const g = (cls, w) => `<g class="${cls}" stroke-width="${w}">${one}${bridge}</g>`;
    return `<svg class="tl" viewBox="0 0 120 52" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g("tl-a", 6.6)}${g("tl-b", 4)}${g("tl-a", 1.5)}</svg>`;
  };
  const tlStyle = document.createElement("style");
  tlStyle.textContent = ".tl .tl-a{stroke:currentColor}.tl .tl-b{stroke:var(--tl-bg,#fff);transition:stroke .35s}.shape:hover,.shape-btn:hover{--tl-bg:var(--beige)}.shape-btn.on{--tl-bg:var(--beige)}.shape-btn:hover:not(.on){--tl-bg:var(--paper)}";
  document.head.appendChild(tlStyle);
  OC.SHAPES = ["Rectangle", "Ronde", "Papillon", "Aviateur", "Géométrique", "Carrée"];

  /* ---------------- Stockage ---------------- */
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("oc_" + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem("oc_" + k, JSON.stringify(v)),
  };
  OC.store = store;

  /* ---------------- Journal ---------------- */
  OC.journal = () => window.OC_JOURNAL || [];
  OC.aUrl = (a) => "article.html?a=" + a.slug;
  OC.aDate = (a) => new Date(a.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  // Visuel d'un article : bannière de la marque si disponible, sinon une monture de la marque
  OC.aCover = (a) => {
    const V = window.OC_BRANDS && OC_BRANDS[a.brand];
    const v = V && (V[a.bannerCat] || V.solaire || V.optique);
    if (a.bannerCat && v && v.banner) return { src: v.banner, banner: true };
    const p = P.find((x) => x.b === a.brand) || P[0];
    return { src: OC.img(p.colors[0].i[0], 900), banner: false };
  };
  OC.postCard = (a) => {
    const c = OC.aCover(a);
    return `<a class="post" href="${OC.aUrl(a)}"><div class="post-img ${c.banner ? "is-banner" : ""}"><img src="${c.src}" alt="" loading="lazy"><span class="post-tag">${esc(a.cat)}</span></div><h3>${esc(a.title)}</h3><p class="small muted">${OC.aDate(a)} · ${a.read} min de lecture</p></a>`;
  };

  /* ---------------- Toast ---------------- */
  OC.toast = (msg) => {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = OC.icon.check.replace("<svg", '<svg width="16" height="16"') + esc(msg);
    t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2600);
  };

  /* ---------------- Carte produit ---------------- */
  OC.card = (p, opts = {}) => {
    const c = p.colors[0];
    const fav = store.get("fav", []).includes(p.id);
    const alt = c.i[1];
    const dots = p.colors.slice(0, 4).map((x) => `<span class="dot" title="${esc(x.n)}" style="background:${OC.colorHex(x.n)}"></span>`).join("");
    return `<article class="card ${opts.reveal ? "reveal" : ""}">
      <div class="card-media">
        ${p.top ? '<span class="card-tag">Iconique</span>' : ""}
        <img class="main ${alt ? "has-alt" : ""}" src="${OC.img(c.i[0], 700)}" alt="${esc(OC.brandLabel(p.b) + " " + p.m)}" loading="lazy">
        ${alt ? `<img class="alt" src="${OC.img(alt, 700)}" alt="" loading="lazy">` : ""}
        <button class="card-fav ${fav ? "on" : ""}" data-fav="${p.id}" aria-label="Ajouter aux favoris" aria-pressed="${fav}">${OC.icon.heart}</button>
        <button class="card-try" data-try="${p.id}">${OC.icon.face} Essayer</button>
      </div>
      <div class="card-info">
        <a class="stretch card-brand" href="${OC.pUrl(p)}">${esc(OC.brandLabel(p.b))}</a>
        <span class="card-name">${esc(p.m)}</span>
        <div class="card-row"><span class="card-price">${OC.price(p.p)}</span><span class="dots">${dots}${p.colors.length > 4 ? `<span class="more">+${p.colors.length - 4}</span>` : ""}</span></div>
      </div>
    </article>`;
  };

  /* ---------------- En-tête + méga menu ---------------- */
  const pick = (filter, n) => P.filter(filter).slice(0, n);
  const megaCard = (p, label) => `<a class="mega-card" href="${OC.pUrl(p)}"><div class="ph"><img src="${OC.img(p.colors[0].i[0], 500)}" alt="" loading="lazy"></div><span>${esc(label)}</span><b>${esc(OC.brandLabel(p.b))} — ${esc(p.m)}</b></a>`;
  const megaShapes = (cat) => `<ul class="mega-shapes">${OC.SHAPES.map((s) => `<li><a href="${OC.url({ c: cat, f: s })}">${OC.shapeSVG(s)}${s}</a></li>`).join("")}</ul>`;
  const megaCat = (cat, title) => {
    const feat = pick((p) => p.cat === cat && p.top, 2);
    const extra = feat.length < 2 ? pick((p) => p.cat === cat, 2 - feat.length) : [];
    const mats = cat === "optique" ? ["Acétate", "Métal", "Titane", "Acétate & métal", "Or 22 carats"] : ["Acétate", "Métal", "Titane", "Injecté"];
    return `<div class="container mega-inner">
      <div><h4>${title}</h4><ul class="big">
        <li><a href="${OC.url({ c: cat })}">Tout voir</a></li>
        <li><a href="${OC.url({ c: cat, g: "Femme" })}">Femme</a></li>
        <li><a href="${OC.url({ c: cat, g: "Homme" })}">Homme</a></li>
        <li><a href="${OC.url({ c: cat, g: "Mixte" })}">Mixte</a></li></ul></div>
      <div><h4>Sélections</h4><ul>
        <li><a href="${OC.url({ c: cat, top: 1 })}">Les iconiques</a></li>
        <li><a href="${OC.url({ c: cat, sort: "desc" })}">Haute lunetterie</a></li>
        <li><a href="${OC.url({ c: cat, b: "Fred" })}">Joaillerie — Fred</a></li>
        <li><a href="${OC.url({ c: cat, b: "Bvlgari" })}">Joaillerie — Bvlgari</a></li>
      </ul><h4 style="margin-top:32px">Matières</h4><ul>${mats.map((m) => `<li><a href="${OC.url({ c: cat, mt: m })}">${m}</a></li>`).join("")}</ul></div>
      <div><h4>Formes</h4>${megaShapes(cat)}</div>
      <div class="mega-feature">${[...feat, ...extra].map((p, i) => megaCard(p, i ? "Nouveauté" : "Iconique")).join("")}</div>
    </div>`;
  };
  const megaBrands = () => {
    const feat = ["DIOR", "CELINE"].map((b) => P.find((p) => p.b === b && p.top) || P.find((p) => p.b === b)).filter(Boolean);
    return `<div class="container mega-inner" style="grid-template-columns:2.6fr 1fr 1.5fr">
      <div><h4>Nos maisons — A à Z</h4><ul class="mega-brands">${OC.brands.map((b) => `<li><a href="${OC.url({ b })}">${esc(OC.brandLabel(b))}</a></li>`).join("")}</ul></div>
      <div><h4>Maisons à l'honneur</h4><div class="mega-logos">${["DIOR", "CELINE", "Saint Laurent", "Fred", "Bvlgari", "Tom Ford"].filter((b) => OC.brands.includes(b)).map((b) => `<a href="${OC.url({ b })}">${OC.logo(b)}</a>`).join("")}</div></div>
      <div class="mega-feature">${feat.map((p) => megaCard(p, OC.brandLabel(p.b))).join("")}</div>
    </div>`;
  };

  function header() {
    const cur = location.pathname.split("/").pop() || "index.html";
    const top = document.createElement("div");
    top.className = "topbar";
    top.innerHTML = `<div class="topbar-inner"><span><b>Essayage virtuel</b> sur toutes nos montures</span><span>Livraison offerte & retours sous 30 jours</span><span>Examen de vue offert en boutique</span></div>`;
    const nav = document.createElement("header");
    nav.className = "nav"; nav.id = "nav";
    nav.innerHTML = `<div class="container nav-inner">
      <ul class="nav-links" role="menubar">
        <li><button data-mega="optique" aria-expanded="false" aria-haspopup="true">Optique</button></li>
        <li><button data-mega="solaire" aria-expanded="false" aria-haspopup="true">Solaire</button></li>
        <li><button data-mega="maisons" aria-expanded="false" aria-haspopup="true">Maisons</button></li>
        <li><a href="#" data-try="">Essayage virtuel</a></li>
        <li><a href="journal.html">Journal</a></li>
        <li><a href="rendez-vous.html" ${cur === "rendez-vous.html" ? 'aria-current="page"' : ""}>La boutique</a></li>
      </ul>
      <a href="index.html" class="logo" aria-label="Optical Corner — Accueil"><img class="logo-dark" src="assets/img/logo-line-black.png" alt="Optical Corner" width="1400" height="131"><img class="logo-light" src="assets/img/logo-line-white.png" alt="" width="1400" height="131"></a>
      <div class="nav-actions">
        <button class="icon-btn" data-open-search aria-label="Rechercher">${OC.icon.search}</button>
        <button class="icon-btn" data-open-fav aria-label="Favoris">${OC.icon.heart}<span class="badge" data-fav-count data-n="0"></span></button>
        <button class="icon-btn" data-open-cart aria-label="Panier">${OC.icon.bag}<span class="badge" data-cart-count data-n="0"></span></button>
        <a class="btn sm nav-rdv" href="rendez-vous.html#rdv">Rendez-vous</a>
        <button class="icon-btn burger" data-open-menu aria-label="Menu">${OC.icon.menu}</button>
      </div>
    </div>
    <div class="mega" data-panel="optique" role="menu">${megaCat("optique", "Lunettes de vue")}</div>
    <div class="mega" data-panel="solaire" role="menu">${megaCat("solaire", "Lunettes de soleil")}</div>
    <div class="mega" data-panel="maisons" role="menu">${megaBrands()}</div>`;
    document.body.prepend(nav);
    document.body.prepend(top);
    const ov = document.createElement("div"); ov.className = "mega-overlay"; document.body.appendChild(ov);

    // Ouverture au survol (desktop) et au clic/clavier
    let timer;
    const close = () => { $$(".mega.show", nav).forEach((m) => m.classList.remove("show")); $$("[data-mega]", nav).forEach((b) => b.setAttribute("aria-expanded", "false")); ov.classList.remove("show"); nav.classList.remove("open"); };
    const open = (key) => {
      clearTimeout(timer);
      // Passage d'un panneau à l'autre : on masque l'ancien instantanément pour éviter la superposition
      $$(".mega.show", nav).forEach((m) => { if (m.dataset.panel !== key) { m.style.transition = "none"; m.classList.remove("show"); void m.offsetWidth; m.style.transition = ""; } });
      close(); const m = $(`[data-panel="${key}"]`, nav); m.classList.add("show"); $(`[data-mega="${key}"]`, nav).setAttribute("aria-expanded", "true"); ov.classList.add("show"); nav.classList.add("open"); };
    $$("[data-mega]", nav).forEach((b) => {
      b.addEventListener("mouseenter", () => { clearTimeout(timer); timer = setTimeout(() => open(b.dataset.mega), 90); });
      b.addEventListener("click", () => (b.getAttribute("aria-expanded") === "true" ? close() : open(b.dataset.mega)));
    });
    $$(".nav-links > li > a, .logo, .nav-actions", nav).forEach((el) => el.addEventListener("mouseenter", () => { clearTimeout(timer); timer = setTimeout(close, 120); }));
    nav.addEventListener("mouseleave", () => { clearTimeout(timer); timer = setTimeout(close, 220); });
    $$(".mega", nav).forEach((m) => m.addEventListener("mouseenter", () => clearTimeout(timer)));
    ov.addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    // Page avec hero plein écran : header transparent, opaque dès qu'on défile ou qu'on le survole
    const heroPage = document.body.classList.contains("hero-page");
    const onScroll = () => { nav.classList.toggle("scrolled", scrollY > 10); if (heroPage) nav.classList.toggle("solid", scrollY > 40); };
    if (heroPage) { nav.addEventListener("mouseenter", () => nav.classList.add("hover")); nav.addEventListener("mouseleave", () => nav.classList.remove("hover")); }
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------------- Menu mobile ---------------- */
  function mobileMenu() {
    const d = document.createElement("aside");
    d.className = "drawer left"; d.id = "m-menu"; d.setAttribute("aria-label", "Menu");
    const acc = (title, links) => `<div class="m-acc"><button aria-expanded="false">${title}${OC.icon.plus}</button><div class="m-panel"><div><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div></div></div>`;
    d.innerHTML = `<div class="drawer-head"><img src="assets/img/logo-line-black.png" alt="Optical Corner" style="height:14px;width:auto"><button class="icon-btn" data-close aria-label="Fermer">${OC.icon.close}</button></div>
      <div class="drawer-body">
        ${acc("Optique", [["Tout voir", OC.url({ c: "optique" })], ["Femme", OC.url({ c: "optique", g: "Femme" })], ["Homme", OC.url({ c: "optique", g: "Homme" })], ...OC.SHAPES.map((s) => [s, OC.url({ c: "optique", f: s })])])}
        ${acc("Solaire", [["Tout voir", OC.url({ c: "solaire" })], ["Femme", OC.url({ c: "solaire", g: "Femme" })], ["Homme", OC.url({ c: "solaire", g: "Homme" })], ...OC.SHAPES.map((s) => [s, OC.url({ c: "solaire", f: s })])])}
        ${acc("Maisons", OC.brands.map((b) => [OC.brandLabel(b), OC.url({ b })]))}
        <div class="m-acc"><a href="#" data-try="">Essayage virtuel</a></div>
        <div class="m-acc"><a href="journal.html">Le journal</a></div>
        <div class="m-acc"><a href="rendez-vous.html">La boutique</a></div>
      </div>
      <div class="drawer-foot"><a class="btn block" href="rendez-vous.html#rdv">Prendre rendez-vous</a></div>`;
    document.body.appendChild(d);
    $$(".m-acc > button", d).forEach((b) => b.addEventListener("click", () => { const o = b.parentElement.classList.toggle("open"); b.setAttribute("aria-expanded", o); }));
  }

  /* ---------------- Tiroirs (menu / panier / favoris) ---------------- */
  const scrim = document.createElement("div"); scrim.className = "scrim";
  function openDrawer(el) { document.body.appendChild(scrim); requestAnimationFrame(() => { el.classList.add("show"); scrim.classList.add("show"); }); document.body.classList.add("lock"); }
  function closeDrawers() { $$(".drawer.show").forEach((d) => d.classList.remove("show")); scrim.classList.remove("show"); document.body.classList.remove("lock"); }
  OC.openDrawer = openDrawer; OC.closeDrawers = closeDrawers;
  scrim.addEventListener("click", closeDrawers);

  /* ---------------- Favoris ---------------- */
  function favDrawer() {
    let d = $("#fav-drawer");
    if (!d) { d = document.createElement("aside"); d.className = "drawer right"; d.id = "fav-drawer"; d.setAttribute("aria-label", "Favoris"); document.body.appendChild(d); }
    const ids = store.get("fav", []);
    const items = ids.map(OC.byId).filter(Boolean);
    d.innerHTML = `<div class="drawer-head"><h3>Favoris (${items.length})</h3><button class="icon-btn" data-close aria-label="Fermer">${OC.icon.close}</button></div>
      <div class="drawer-body">${items.length ? items.map((p) => `<div class="cart-item"><a class="ph" href="${OC.pUrl(p)}"><img src="${OC.img(p.colors[0].i[0], 300)}" alt=""></a><div><b>${esc(OC.brandLabel(p.b))}</b><p>${esc(p.m)}</p><p>${OC.price(p.p)}</p><div class="cart-row"><a class="link-u" href="${OC.pUrl(p)}">Voir</a><button class="rm" data-fav="${p.id}">Retirer</button></div></div></div>`).join("") : `<div class="cart-empty">${OC.icon.heart.replace("<svg", '<svg width="34" height="34"')}<p>Aucune monture en favori pour le moment.</p><a class="btn ghost" href="collection.html">Découvrir</a></div>`}</div>`;
    return d;
  }
  function toggleFav(id) {
    id = +id; let f = store.get("fav", []);
    const on = !f.includes(id);
    f = on ? [...f, id] : f.filter((x) => x !== id);
    store.set("fav", f);
    $$(`[data-fav="${id}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    updateCounts();
    if ($("#fav-drawer.show")) favDrawer();
    OC.toast(on ? "Ajouté aux favoris" : "Retiré des favoris");
  }

  /* ---------------- Panier ---------------- */
  OC.LENSES = {
    none: { n: "Monture seule", d: "Verres de présentation", p: 0 },
    single: { n: "Verres unifocaux", d: "Haute définition, anti-reflet premium", p: 190 },
    prog: { n: "Verres progressifs", d: "Sur mesure, vision fluide de près à loin", p: 490 },
    sun: { n: "Verres solaires correcteurs", d: "Teinte assortie, protection UV400", p: 240 },
  };
  OC.cart = {
    items: () => store.get("cart", []),
    add(id, ci = 0, lens = "none", si = 0) {
      const it = this.items(); const k = `${id}-${ci}-${si}-${lens}`;
      const ex = it.find((x) => x.k === k);
      ex ? ex.q++ : it.push({ k, id: +id, ci: +ci, si: +si, lens, q: 1 });
      store.set("cart", it); updateCounts(); cartDrawer(); openDrawer($("#cart-drawer"));
    },
    set(k, q) { let it = this.items(); it = q > 0 ? it.map((x) => (x.k === k ? { ...x, q } : x)) : it.filter((x) => x.k !== k); store.set("cart", it); updateCounts(); cartDrawer(); },
  };
  // Prix d'une monture selon le coloris et la taille choisis
  OC.unitPrice = (p, ci = 0, si = 0) => { const z = p.colors[ci] && p.colors[ci].sz && p.colors[ci].sz[si]; return z && z.p ? z.p : p.p; };
  OC.price2 = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  function cartDrawer() {
    let d = $("#cart-drawer");
    if (!d) { d = document.createElement("aside"); d.className = "drawer right"; d.id = "cart-drawer"; d.setAttribute("aria-label", "Panier"); document.body.appendChild(d); }
    const it = OC.cart.items().map((x) => ({ ...x, p: OC.byId(x.id) })).filter((x) => x.p);
    const total = it.reduce((s, x) => s + (OC.unitPrice(x.p, x.ci, x.si || 0) + OC.LENSES[x.lens].p) * x.q, 0);
    d.innerHTML = `<div class="drawer-head"><h3>Panier (${it.reduce((s, x) => s + x.q, 0)})</h3><button class="icon-btn" data-close aria-label="Fermer">${OC.icon.close}</button></div>
      <div class="drawer-body">${it.length ? it.map((x) => { const c = x.p.colors[x.ci] || x.p.colors[0]; return `<div class="cart-item"><a class="ph" href="${OC.pUrl(x.p, x.ci)}"><img src="${OC.img(c.i[0], 300)}" alt=""></a><div><b>${esc(OC.brandLabel(x.p.b))}</b><p style="color:var(--ink)">${esc(x.p.m)}</p><p>${esc(c.n)}${c.sz && c.sz[x.si || 0] && c.sz[x.si || 0].c ? " · " + esc(c.sz[x.si || 0].c) : ""} · ${esc(OC.LENSES[x.lens].n)}</p><div class="cart-row"><span class="qty"><button data-q="${x.k}" data-d="-1" aria-label="Moins">−</button><span>${x.q}</span><button data-q="${x.k}" data-d="1" aria-label="Plus">+</button></span><span>${OC.price2((OC.unitPrice(x.p, x.ci, x.si || 0) + OC.LENSES[x.lens].p) * x.q)}</span></div><button class="rm" data-q="${x.k}" data-d="-999" style="margin-top:8px">Retirer</button></div></div>`; }).join("") : `<div class="cart-empty">${OC.icon.bag.replace("<svg", '<svg width="34" height="34"')}<p>Votre panier est vide.</p><a class="btn ghost" href="collection.html">Découvrir la collection</a></div>`}</div>
      ${it.length ? `<div class="drawer-foot"><div class="total"><span>Total</span><b style="font-weight:500">${OC.price2(total)}</b></div><p class="tiny muted" style="margin:0 0 16px">Livraison offerte · Ajustage en boutique offert</p><button class="btn block" data-checkout>Valider la commande</button></div>` : ""}`;
    return d;
  }
  function updateCounts() {
    const n = OC.cart.items().reduce((s, x) => s + x.q, 0);
    $$("[data-cart-count]").forEach((b) => { b.textContent = n; b.dataset.n = n; });
    const f = store.get("fav", []).length;
    $$("[data-fav-count]").forEach((b) => { b.textContent = f; b.dataset.n = f; });
  }

  /* ---------------- Recherche ---------------- */
  function search() {
    const s = document.createElement("div");
    s.className = "search"; s.setAttribute("role", "dialog"); s.setAttribute("aria-label", "Recherche");
    s.innerHTML = `<div class="container"><div class="search-bar">${OC.icon.search}<input type="search" placeholder="Rechercher une maison, un modèle…" aria-label="Rechercher"><button class="icon-btn" data-close-search aria-label="Fermer">${OC.icon.close}</button></div>
      <div class="search-res"><div class="search-sugg">${["Dior", "Celine", "Saint Laurent", "Fred", "Ronde", "Titane", "Écaille"].map((x) => `<button class="chip" data-sugg="${x}">${x}</button>`).join("")}</div><div class="grid" data-results></div></div></div>`;
    document.body.appendChild(s);
    const input = $("input", s), out = $("[data-results]", s);
    const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const run = () => {
      const q = norm(input.value.trim());
      const list = q ? P.filter((p) => norm([p.b, OC.brandLabel(p.b), p.m, p.f, p.mt, p.g, p.cat, ...p.colors.map((c) => c.n)].join(" ")).includes(q)) : P.filter((p) => p.top);
      out.innerHTML = list.slice(0, 8).map((p) => OC.card(p)).join("") || `<p class="muted">Aucun résultat pour « ${esc(input.value)} ».</p>`;
      if (q && list.length > 8) out.insertAdjacentHTML("afterend", "");
    };
    input.addEventListener("input", run);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && input.value.trim()) location.href = OC.url({ q: input.value.trim() }); });
    s.addEventListener("click", (e) => { const b = e.target.closest("[data-sugg]"); if (b) { input.value = b.dataset.sugg; run(); } });
    OC.openSearch = () => { s.classList.add("show"); document.body.classList.add("lock"); run(); setTimeout(() => input.focus(), 300); };
    OC.closeSearch = () => { s.classList.remove("show"); document.body.classList.remove("lock"); };
  }

  /* ---------------- Pied de page ---------------- */
  function footer() {
    const f = document.createElement("footer");
    f.className = "footer";
    f.innerHTML = `<div class="container">
      <div class="footer-top">
        <div><img src="assets/img/monogram-white.png" alt="Optical Corner" style="width:64px"><p style="max-width:300px;margin-top:26px">Maison d'optique indépendante. Haute lunetterie, examen de vue et ajustage sur mesure.</p></div>
        <div><h4>Collections</h4><ul><li><a href="${OC.url({ c: "optique" })}">Lunettes de vue</a></li><li><a href="${OC.url({ c: "solaire" })}">Lunettes de soleil</a></li><li><a href="${OC.url({ top: 1 })}">Les iconiques</a></li><li><a href="#" data-try="">Essayage virtuel</a></li><li><a href="journal.html">Le journal</a></li></ul></div>
        <div><h4>Maisons</h4><ul>${["DIOR", "CELINE", "Saint Laurent", "Fred", "Bvlgari"].map((b) => `<li><a href="${OC.url({ b })}">${OC.brandLabel(b)}</a></li>`).join("")}</ul></div>
        <div><h4>Services</h4><ul><li><a href="rendez-vous.html#rdv">Examen de vue</a></li><li><a href="rendez-vous.html#services">Ajustage & entretien</a></li><li><a href="rendez-vous.html#services">Verres sur mesure</a></li><li><a href="rendez-vous.html#services">Tiers payant</a></li></ul></div>
        <div><h4>La boutique</h4><ul><li>12 rue du Faubourg<br>75008 Paris</li><li>Mar. – Sam. · 10h – 19h</li><li><a href="tel:+33100000000">01 00 00 00 00</a></li><li><a href="rendez-vous.html#rdv">Prendre rendez-vous</a></li></ul></div>
      </div>
      <div class="footer-bot"><span>© ${new Date().getFullYear()} Optical Corner. Tous droits réservés.</span><span>Mentions légales · CGV · Confidentialité · Cookies</span></div>
      <div class="footer-word"><img src="assets/img/logo-line-white.png" alt="" loading="lazy"></div>
    </div>`;
    document.body.appendChild(f);
  }

  /* =========================================================
     ESSAYAGE VIRTUEL
     - Caméra frontale ou photo importée : tout reste dans le navigateur.
     - Suivi du visage via MediaPipe Face Landmarker (478 points).
     - Le fond blanc des photos produit est détouré à la volée.
     - Réglages manuels : taille, hauteur, glisser pour ajuster.
     ========================================================= */
  const MP_VER = "0.10.14";
  let landmarker = null, landmarkerP = null;
  function loadLandmarker() {
    if (landmarkerP) return landmarkerP;
    landmarkerP = (async () => {
      const vision = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/vision_bundle.mjs`);
      const fs = await vision.FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/wasm`);
      const opts = (delegate) => ({ baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", delegate }, runningMode: "VIDEO", numFaces: 1 });
      try { landmarker = await vision.FaceLandmarker.createFromOptions(fs, opts("GPU")); }
      catch { landmarker = await vision.FaceLandmarker.createFromOptions(fs, opts("CPU")); }
      return landmarker;
    })();
    landmarkerP.catch(() => (landmarkerP = null));
    return landmarkerP;
  }

  // Détourage du fond blanc + recadrage sur la monture
  const cutCache = new Map();
  function cutout(url) {
    if (cutCache.has(url)) return cutCache.get(url);
    const pr = new Promise((resolve) => {
      const img = new Image();
      if (OC.isVF(url)) {
        // Packshots Visiofactory déjà détourés (PNG) ; leur CDN interdit la lecture des pixels :
        // on recadre sur la zone de la monture mesurée sur leurs vues de face.
        img.onload = () => { const w = img.naturalWidth, h = img.naturalHeight; resolve({ el: img, sx: w * 0.143, sy: h * 0.283, w: w * 0.714, h: h * 0.476, blend: true }); };
        img.onerror = () => resolve(null);
        img.src = url;
        return;
      }
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight;
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
        let data;
        try { data = x.getImageData(0, 0, w, h); } catch { return resolve({ el: img, blend: true, w, h }); }
        const d = data.data; let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          const lum = (r + g + b) / 3, sat = mx - mn;
          let a = 255;
          if (sat < 26) { a = lum > 246 ? 0 : lum > 214 ? Math.round(((246 - lum) / 32) * 255) : 255; }
          d[i + 3] = a;
          if (a > 40) { const p = i / 4, px = p % w, py = (p / w) | 0; if (px < minX) minX = px; if (px > maxX) maxX = px; if (py < minY) minY = py; if (py > maxY) maxY = py; }
        }
        x.putImageData(data, 0, 0);
        if (maxX <= minX) return resolve({ el: c, w, h });
        const cw = maxX - minX + 1, ch = maxY - minY + 1;
        const o = document.createElement("canvas"); o.width = cw; o.height = ch;
        o.getContext("2d").drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
        resolve({ el: o, w: cw, h: ch });
      };
      img.onerror = () => resolve(null);
      img.src = OC.img(url, 900);
    });
    cutCache.set(url, pr);
    return pr;
  }

  const T = { p: null, ci: 0, frame: null, stream: null, raf: 0, mode: null, pose: null, size: 1, lift: 0, drag: { x: 0, y: 0 }, lastTs: 0 };
  const FACE_SVG = `<svg class="face" viewBox="0 0 200 240" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M100 14c-46 0-72 34-72 86 0 62 34 120 72 120s72-58 72-120c0-52-26-86-72-86z" opacity=".55"/><path d="M100 26c-38 0-60 29-60 74 0 54 28 106 60 106s60-52 60-106c0-45-22-74-60-74z" opacity=".3"/><g stroke-width="1.6"><circle cx="70" cy="102" r="20"/><circle cx="130" cy="102" r="20"/><path d="M90 100c6-5 14-5 20 0M50 98l-18-4M150 98l18-4"/></g></svg>`;

  OC.openTryOn = function (id, ci = 0, si = 0) {
    const p = OC.byId(id) || P.find((x) => x.top && x.cat === "optique") || P[0];
    T.p = p; T.ci = Math.min(ci, p.colors.length - 1); T.si = si || 0; resetSmooth();
    let m = $("#tryon");
    if (!m) { m = document.createElement("div"); m.className = "modal"; m.id = "tryon"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Essayage virtuel"); document.body.appendChild(m); }
    m.innerHTML = `<div class="modal-box">
      <button class="close-btn" data-close-tryon aria-label="Fermer">${OC.icon.close}</button>
      <div class="tryon">
        <div class="tryon-stage" id="to-stage">
          <div class="to-status" id="to-status"><i></i><span>Recherche du visage…</span></div>
          <div class="to-guide" id="to-guide">${FACE_SVG}
            <h4>Essayez la monture sur votre visage</h4>
            <p>Placez-vous face à l'écran, bien éclairé, cheveux dégagés. Aucune image n'est enregistrée ni envoyée : tout se passe sur votre appareil.</p>
            <div class="btns" style="justify-content:center;margin-top:8px"><button class="btn light" id="to-cam">${OC.icon.camera} Activer la caméra</button><label class="btn ghost-light" style="cursor:pointer">${OC.icon.upload} Importer une photo<input type="file" accept="image/*" id="to-file" hidden></label></div>
            <p class="tiny" id="to-err" style="color:#e8a48a;min-height:1em"></p>
          </div>
          <canvas class="overlay" id="to-canvas"></canvas>
          <div class="to-tools" id="to-tools"><button id="to-shot">${OC.icon.shot} Capturer</button><button id="to-reset">${OC.icon.refresh} Recentrer</button></div>
        </div>
        <div class="tryon-side">
          <div><p class="eyebrow" style="margin-bottom:10px">Essayage virtuel</p><div class="pdp-brand" id="to-brand"></div><h3 class="h3" id="to-name" style="margin-top:6px"></h3><p class="muted small" id="to-price" style="margin:6px 0 0"></p></div>
          <div><div class="opt-label">Coloris <span id="to-colname"></span></div><div class="swatches" id="to-colors"></div></div>
          <div><div class="opt-label">Autres montures</div><div class="to-frames" id="to-frames"></div></div>
          <div class="to-adjust">
            <div class="slider"><label for="to-size">Taille <span id="to-size-v">100 %</span></label><input type="range" id="to-size" min="80" max="125" value="100"></div>
            <div class="slider"><label for="to-lift">Hauteur <span id="to-lift-v">0</span></label><input type="range" id="to-lift" min="-30" max="30" value="0"></div>
          </div>
          <div class="to-measure" id="to-measure"></div>
          <div class="pdp-actions"><a class="btn ghost" id="to-see" href="#">Voir la fiche</a><button class="btn" id="to-add">Ajouter</button></div>
          <p class="to-note">Rendu indicatif : la taille réelle et l'ajustage sont validés par nos opticiens en boutique.</p>
        </div>
      </div></div>`;
    requestAnimationFrame(() => m.classList.add("show"));
    document.body.classList.add("lock");
    T.size = 1; T.lift = 0; T.drag = { x: 0, y: 0 }; T.pose = null; T.mode = null;
    renderSide(); setFrame();
    loadLandmarker().catch(() => {});

    $("#to-cam").onclick = startCam;
    $("#to-file").onchange = (e) => e.target.files[0] && startPhoto(e.target.files[0]);
    $("#to-size").oninput = (e) => { T.size = e.target.value / 100; $("#to-size-v").textContent = e.target.value + " %"; if (T.mode === "photo") drawPhoto(); };
    $("#to-lift").oninput = (e) => { T.lift = +e.target.value; $("#to-lift-v").textContent = e.target.value; if (T.mode === "photo") drawPhoto(); };
    $("#to-reset").onclick = () => { T.drag = { x: 0, y: 0 }; T.size = 1; T.lift = 0; $("#to-size").value = 100; $("#to-lift").value = 0; $("#to-size-v").textContent = "100 %"; $("#to-lift-v").textContent = "0"; if (T.mode === "photo") drawPhoto(); };
    $("#to-shot").onclick = snapshot;
    $("#to-add").onclick = () => { OC.cart.add(T.p.id, T.ci); };
    dragSetup($("#to-stage"));
  };

  function measures() {
    const el = $("#to-measure"); if (!el) return;
    const mm = frameMM(), q = T.pose;
    const parts = [];
    if (mm) parts.push(`<span><b>${mm} mm</b>Largeur de la monture</span>`);
    if (q && q.real && q.pd > 45 && q.pd < 80) parts.push(`<span><b>${Math.round(q.pd)} mm</b>Écart pupillaire estimé</span>`);
    el.innerHTML = parts.join("") + (parts.length ? `<small>${mm ? "Monture affichée à sa taille réelle, mesurée grâce à votre iris." : ""} Mesures indicatives, confirmées par nos opticiens.</small>` : "");
  }
  function renderSide() {
    const p = T.p, c = p.colors[T.ci];
    $("#to-brand").textContent = OC.brandLabel(p.b);
    $("#to-name").textContent = p.m;
    $("#to-price").textContent = OC.price(p.p);
    $("#to-colname").textContent = c.n;
    $("#to-see").href = OC.pUrl(p, T.ci);
    $("#to-colors").innerHTML = p.colors.map((x, i) => `<button class="sw ${i === T.ci ? "on" : ""}" data-to-ci="${i}" title="${esc(x.n)}" aria-label="${esc(x.n)}"><img src="${OC.img(x.i[0], 200)}" alt=""></button>`).join("");
    const peers = [p, ...P.filter((x) => x.cat === p.cat && x.id !== p.id)].slice(0, 24);
    $("#to-frames").innerHTML = peers.map((x) => `<button class="${x.id === p.id ? "on" : ""}" data-to-p="${x.id}" title="${esc(OC.brandLabel(x.b) + " " + x.m)}"><img src="${OC.img(x.colors[0].i[0], 240)}" alt="" loading="lazy"><span>${esc(OC.brandLabel(x.b))}</span></button>`).join("");
  }
  async function setFrame() {
    const url = OC.frontImg(T.p.colors[T.ci]);
    const f = await cutout(url);
    if (OC.frontImg(T.p.colors[T.ci]) !== url) return;
    T.frame = f;
    const cv = $("#to-canvas"); if (cv) cv.style.mixBlendMode = f && f.blend ? "multiply" : "";
    if (T.mode === "photo") drawPhoto();
  }

  function status(text, ok) {
    const s = $("#to-status"); if (!s) return;
    s.classList.add("show"); s.classList.toggle("ok", !!ok); $("span", s).textContent = text;
  }

  async function startCam() {
    const err = $("#to-err");
    if (!navigator.mediaDevices?.getUserMedia) { err.textContent = "La caméra n'est pas disponible sur ce navigateur. Importez plutôt une photo."; return; }
    try {
      $("#to-cam").disabled = true; $("#to-cam").lastChild.textContent = " Connexion…";
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      stopMedia(); T.stream = stream; T.mode = "cam";
      const stage = $("#to-stage");
      const v = document.createElement("video"); v.playsInline = true; v.muted = true; v.srcObject = stream; v.id = "to-video";
      stage.prepend(v); await v.play();
      $("#to-guide").style.display = "none"; $("#to-tools").classList.add("show");
      $("#to-canvas").classList.add("mirror");
      status("Chargement du suivi…");
      try { await loadLandmarker(); status("Recherche du visage…"); } catch { status("Suivi indisponible — glissez la monture"); }
      loop();
    } catch (e) {
      $("#to-cam").disabled = false; $("#to-cam").lastChild.textContent = " Activer la caméra";
      err.textContent = e && e.name === "NotAllowedError" ? "Accès à la caméra refusé. Autorisez-le dans votre navigateur, ou importez une photo." : "Impossible d'accéder à la caméra. Vous pouvez importer une photo.";
    }
  }

  async function startPhoto(file) {
    stopMedia(); T.mode = "photo";
    const stage = $("#to-stage");
    $$(".photo", stage).forEach((x) => x.remove());
    const img = new Image(); img.className = "photo"; img.alt = "";
    img.src = URL.createObjectURL(file);
    await img.decode().catch(() => {});
    img.style.objectFit = "contain"; stage.prepend(img);
    $("#to-guide").style.display = "none"; $("#to-tools").classList.add("show");
    $("#to-canvas").classList.remove("mirror");
    status("Analyse de la photo…");
    T.pose = null;
    try {
      const lm = await loadLandmarker();
      const r = lm.detectForVideo(img, (T.lastTs = Math.max(performance.now(), T.lastTs + 1)));
      T.pose = r.faceLandmarks && r.faceLandmarks[0] ? poseFrom(r.faceLandmarks[0], img.naturalWidth, img.naturalHeight) : null;
      status(T.pose ? "Visage détecté" : "Visage non détecté — glissez la monture", !!T.pose);
    } catch { status("Suivi indisponible — glissez la monture"); }
    drawPhoto();
  }

  // Calcule position / taille / angle de la monture à partir des points du visage
  // Pose de la monture à partir des 478 points du visage (dont l'iris).
  // - Échelle réelle : le diamètre de l'iris humain est d'environ 11,7 mm ; il donne le nombre de pixels par mm.
  // - Rotation de la tête : écart de profondeur entre les deux coins externes des yeux.
  const IRIS_MM = 11.7;
  function poseFrom(l, w, h) {
    const P2 = (i) => ({ x: l[i].x * w, y: l[i].y * h, z: l[i].z * w });
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const hasIris = l.length > 477;
    const pupL = hasIris ? P2(468) : mid(P2(33), P2(133)), pupR = hasIris ? P2(473) : mid(P2(362), P2(263));
    const irisPx = hasIris ? (d(P2(469), P2(471)) + d(P2(474), P2(476))) / 2 : 0;
    const cL = P2(33), cR = P2(263), tL = P2(127), tR = P2(356);
    const faceW = d(tL, tR);
    const pxmm = irisPx > 2 ? irisPx / IRIS_MM : faceW / 140;
    const dx = Math.max(cR.x - cL.x, 1);
    const turn = Math.max(-0.9, Math.min(0.9, (cR.z - cL.z) / dx)); // > 0 : côté gauche de l'image plus proche
    return {
      x: (pupL.x + pupR.x) / 2, y: (pupL.y + pupR.y) / 2,
      a: Math.atan2(pupR.y - pupL.y, pupR.x - pupL.x),
      pxmm, faceW, turn, pd: d(pupL, pupR) / pxmm, real: irisPx > 2,
    };
  }
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  function mapCover(pose, vw, vh, W, H, contain) {
    const s = contain ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh);
    const ox = (W - vw * s) / 2, oy = (H - vh * s) / 2;
    return { ...pose, x: pose.x * s + ox, y: pose.y * s + oy, pxmm: pose.pxmm * s, faceW: pose.faceW * s };
  }

  // Largeur réelle de la face de la monture (mm) : 2 verres + pont + tenons, depuis le calibre « 52-18 »
  function frameMM() {
    const c = T.p && T.p.colors[T.ci];
    const z = c && c.sz && (c.sz[T.si] || c.sz[0]);
    const m = z && String(z.c).match(/(\d{2})\s*[-x]\s*(\d{2})/);
    return m ? 2 * +m[1] + +m[2] + 12 : 0;
  }

  function drawFrame(ctx, W, H, pose) {
    ctx.clearRect(0, 0, W, H);
    const F = T.frame;
    if (!F) return;
    const q = pose || { x: W / 2, y: H * 0.42, pxmm: Math.min(W, H) / 260, faceW: Math.min(W, H) * 0.5, a: 0, turn: 0 };
    // Largeur : taille réelle si le calibre est connu, sinon proportionnelle au visage
    const mm = frameMM();
    let fw = mm && q.pxmm ? mm * q.pxmm : q.faceW * 0.98;
    if (q.faceW) fw = Math.max(q.faceW * 0.78, Math.min(fw, q.faceW * 1.22));
    fw *= T.size;
    const fh = fw * (F.h / F.w);
    // Perspective : le côté le plus proche grandit, la face se resserre
    const t = q.turn || 0, squeeze = 1 / Math.sqrt(1 + t * t * 0.9);
    ctx.save();
    ctx.translate(q.x + T.drag.x + t * fw * 0.06, q.y + T.drag.y + T.lift * (fw / 200));
    ctx.rotate(q.a);
    // Perspective dessinée bande par bande dans un calque, puis posée en une fois avec son ombre
    const sx0 = F.sx || 0, sy0 = F.sy || 0, N = Math.abs(t) > 0.02 ? 28 : 1;
    const W2 = fw * squeeze, kMax = 1 + 0.32 * Math.abs(t), LH = Math.ceil(fh * kMax) + 4;
    const L = T._layer || (T._layer = document.createElement("canvas"));
    L.width = Math.ceil(W2) + 4; L.height = LH;
    const lx = L.getContext("2d"); lx.clearRect(0, 0, L.width, L.height);
    const y0 = fh * 0.46 * kMax + 2; // ligne des pupilles dans le calque
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N, um = (u0 + u1) / 2;
      const k = 1 + 0.32 * t * (0.5 - um) * 2; // facteur de profondeur de la bande
      const xa = 2 + W2 * u0, xb = 2 + W2 * u1;
      lx.drawImage(F.el, sx0 + F.w * u0, sy0, F.w / N, F.h, xa, y0 - fh * 0.46 * k, xb - xa + (N > 1 ? 0.5 : 0), fh * k);
    }
    // Ombre portée seulement pour les montures détourées (sinon le cadre de la photo apparaîtrait)
    if (!F.blend) { ctx.shadowColor = "rgba(0,0,0,.24)"; ctx.shadowBlur = fw * 0.02; ctx.shadowOffsetY = fw * 0.012; }
    ctx.drawImage(L, -W2 / 2 - 2, -y0);
    ctx.restore();
  }

  // Filtre One Euro : supprime le tremblement sans créer de retard quand on bouge la tête
  const OE = {};
  function oneEuro(key, v, t, minCut = 1.2, beta = 0.02) {
    const f = OE[key] || (OE[key] = { x: v, dx: 0, t });
    const dt = Math.max((t - f.t) / 1000, 1 / 120); f.t = t;
    const alpha = (c) => 1 / (1 + 1 / (2 * Math.PI * c * dt));
    const dx = (v - f.x) / dt; f.dx += alpha(1) * (dx - f.dx);
    const cut = minCut + beta * Math.abs(f.dx);
    f.x += alpha(cut) * (v - f.x);
    return f.x;
  }
  function smooth(p, t) {
    const o = { ...p };
    for (const [k, mc, b] of [["x", 1.5, 0.015], ["y", 1.5, 0.015], ["pxmm", 0.6, 0.002], ["faceW", 0.8, 0.005], ["a", 1.2, 0.3], ["turn", 1.2, 0.3]]) o[k] = oneEuro(k, p[k], t, mc, b);
    return o;
  }
  function resetSmooth() { for (const k in OE) delete OE[k]; }

  function sizeCanvas() {
    const cv = $("#to-canvas"), st = $("#to-stage"); if (!cv || !st) return null;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = st.clientWidth, H = st.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }

  function loop() {
    cancelAnimationFrame(T.raf);
    const v = $("#to-video");
    const tick = () => {
      if (!v || T.mode !== "cam" || !document.body.contains(v)) return;
      const c = sizeCanvas(); if (!c) return;
      let target = null;
      if (landmarker && v.readyState >= 2) {
        const ts = Math.max(performance.now(), T.lastTs + 1); T.lastTs = ts;
        try {
          const r = landmarker.detectForVideo(v, ts);
          if (r.faceLandmarks && r.faceLandmarks[0]) target = mapCover(poseFrom(r.faceLandmarks[0], v.videoWidth, v.videoHeight), v.videoWidth, v.videoHeight, c.W, c.H);
        } catch {}
        status(target ? "Visage suivi" : "Recherche du visage…", !!target);
      }
      if (target) {
        // Lissage pour un rendu stable
        T.pose = smooth(target, performance.now());
      }
      drawFrame(c.ctx, c.W, c.H, T.pose);
      if (!T._m || performance.now() - T._m > 500) { T._m = performance.now(); measures(); }
      T.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  function drawPhoto() {
    const img = $("#to-stage .photo"); const c = sizeCanvas(); if (!img || !c) return;
    const pose = T.pose ? mapCover(T.pose, img.naturalWidth, img.naturalHeight, c.W, c.H, true) : null;
    drawFrame(c.ctx, c.W, c.H, pose);
    measures();
  }

  function dragSetup(stage) {
    let start = null;
    stage.addEventListener("pointerdown", (e) => { if (!T.mode || e.target.closest("button,label")) return; start = { x: e.clientX, y: e.clientY, dx: T.drag.x, dy: T.drag.y }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", (e) => {
      if (!start) return;
      const mx = T.mode === "cam" ? -1 : 1; // la vidéo est en miroir
      T.drag = { x: start.dx + (e.clientX - start.x) * mx, y: start.dy + (e.clientY - start.y) };
      if (T.mode === "photo") drawPhoto();
    });
    stage.addEventListener("pointerup", () => (start = null));
    stage.addEventListener("pointercancel", () => (start = null));
  }

  function snapshot() {
    const st = $("#to-stage"), cv = $("#to-canvas"); const W = cv.width, H = cv.height;
    const out = document.createElement("canvas"); out.width = W; out.height = H; const x = out.getContext("2d");
    const src = $("#to-video") || $("#to-stage .photo"); if (!src) return;
    const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    const contain = T.mode === "photo";
    const s = contain ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh);
    x.fillStyle = "#121110"; x.fillRect(0, 0, W, H);
    x.save();
    if (T.mode === "cam") { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(src, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s);
    if (cv.style.mixBlendMode === "multiply") x.globalCompositeOperation = "multiply";
    x.drawImage(cv, 0, 0);
    x.restore();
    x.globalCompositeOperation = "source-over";
    const a = document.createElement("a");
    a.download = `optical-corner-${T.p.m.replace(/\W+/g, "-").toLowerCase()}.png`;
    try { a.href = out.toDataURL("image/png"); a.click(); OC.toast("Photo enregistrée"); } catch { OC.toast("Capture indisponible pour cette monture"); }
  }

  function stopMedia() {
    cancelAnimationFrame(T.raf);
    if (T.stream) { T.stream.getTracks().forEach((t) => t.stop()); T.stream = null; }
    $("#to-video")?.remove();
  }
  function closeTryOn() {
    stopMedia(); T.mode = null;
    const m = $("#tryon"); if (m) { m.classList.remove("show"); }
    document.body.classList.remove("lock");
  }
  OC.closeTryOn = closeTryOn;

  /* ---------------- Révélations au défilement ---------------- */
  OC.observe = () => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal:not(.in)").forEach((el) => io.observe(el));
  };

  /* ---------------- Délégation d'événements ---------------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const tr = t.closest("[data-try]");
    if (tr) { e.preventDefault(); OC.openTryOn(tr.dataset.try === "" ? null : +tr.dataset.try, +(tr.dataset.ci || 0), +(tr.dataset.si || 0)); return; }
    const fv = t.closest("[data-fav]"); if (fv) { e.preventDefault(); toggleFav(fv.dataset.fav); return; }
    if (t.closest("[data-open-menu]")) return openDrawer($("#m-menu"));
    if (t.closest("[data-open-cart]")) { cartDrawer(); return openDrawer($("#cart-drawer")); }
    if (t.closest("[data-open-fav]")) { favDrawer(); return openDrawer($("#fav-drawer")); }
    if (t.closest("[data-close]")) return closeDrawers();
    if (t.closest("[data-open-search]")) return OC.openSearch();
    if (t.closest("[data-close-search]")) return OC.closeSearch();
    const q = t.closest("[data-q]"); if (q) { const it = OC.cart.items().find((x) => x.k === q.dataset.q); if (it) OC.cart.set(it.k, it.q + +q.dataset.d); return; }
    if (t.closest("[data-checkout]")) { OC.toast("Démo : le paiement sera branché sur la boutique en ligne"); return; }
    if (t.closest("[data-close-tryon]") || t.id === "tryon") return closeTryOn();
    const tp = t.closest("[data-to-p]"); if (tp) { T.p = OC.byId(tp.dataset.toP); T.ci = 0; T.si = 0; renderSide(); setFrame(); measures(); return; }
    const tc = t.closest("[data-to-ci]"); if (tc) { T.ci = +tc.dataset.toCi; renderSide(); setFrame(); return; }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawers(); OC.closeSearch?.(); if ($("#tryon.show")) closeTryOn(); } });
  addEventListener("resize", () => { if (T.mode === "photo") drawPhoto(); });

  /* ---------------- Init ---------------- */
  header(); mobileMenu(); search(); footer(); updateCounts();
  // Flou progressif en bas d'écran, masqué en arrivant au pied de page
  const eb = document.createElement("div"); eb.className = "edge-blur"; eb.setAttribute("aria-hidden", "true");
  eb.innerHTML = "<div></div><div></div><div></div><div></div>"; document.body.appendChild(eb);
  const ebCheck = () => eb.classList.toggle("off", innerHeight + scrollY >= document.documentElement.scrollHeight - 40);
  addEventListener("scroll", ebCheck, { passive: true }); addEventListener("resize", ebCheck); setTimeout(ebCheck, 300);
  const fav = document.createElement("link"); fav.rel = "icon"; fav.href = "assets/img/favicon.png"; document.head.appendChild(fav);
  document.addEventListener("DOMContentLoaded", () => OC.observe());
})();
