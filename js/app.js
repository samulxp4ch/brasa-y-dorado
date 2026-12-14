/* ============================================================================
   BRASA & DORADO — LÓGICA DE LA PÁGINA
   Renderiza el menú y el carrito a partir de js/config.js.
   No requiere personalización: todo vive en config.js y styles.css.
   ============================================================================ */
(function () {
  "use strict";

  const C = window.BD_CONFIG || {};
  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- utilidades ---------- */
  const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const fmt = (n) => money.format(n).replace(/\u00A0/g, " ");

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    whatsapp: '<path style="fill:currentColor;stroke:none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    bag: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  };
  function icon(name, cls) {
    const fill = name === "whatsapp";
    const strokeAttrs = fill ? 'fill="none" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    return `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" ${strokeAttrs} aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
  }

  /* Crea elementos sin ensuciar el HTML con datos externos. */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v; // solo con contenido interno de confianza
        else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      }
    }
    if (children) for (const c of [].concat(children)) {
      if (!c) continue;
      if (typeof c === "string" && c.trimStart().startsWith("<")) {
        // marcado interno de confianza (íconos del propio archivo)
        const t = document.createElement("template");
        t.innerHTML = c.trim();
        node.append(t.content);
      } else {
        node.append(c);
      }
    }
    return node;
  }

  /* ---------- estado ---------- */
  const productos = new Map(((C.menu && C.menu.productos) || []).map((p) => [p.id, p]));
  const categorias = (C.menu && C.menu.categorias) || [];
  const LS_KEY = "bd-pedido-v1";
  const state = { items: new Map(), mode: "domicilio", note: "" };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ items: [...state.items], mode: state.mode, note: state.note }));
    } catch (e) { /* almacenamiento no disponible: la página funciona igual */ }
  }
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "null");
      if (!raw) return;
      for (const it of raw.items || []) {
        // formato guardado: pares [id, qty]
        const id = Array.isArray(it) ? it[0] : it && it.id;
        const qty = Array.isArray(it) ? it[1] : it && it.qty;
        if (productos.has(id) && Number.isFinite(qty) && qty > 0) {
          state.items.set(id, Math.min(99, Math.floor(qty)));
        }
      }
      if (raw.mode === "domicilio" || raw.mode === "recoger") state.mode = raw.mode;
      if (typeof raw.note === "string") state.note = raw.note.slice(0, 300);
    } catch (e) { /* datos corruptos: se ignora */ }
  }

  function totals() {
    let subtotal = 0, count = 0;
    for (const [id, qty] of state.items) {
      const p = productos.get(id);
      if (!p) continue;
      subtotal += p.precio * qty;
      count += qty;
    }
    return { subtotal, count };
  }

  /* ---------- render fijo (marca, portada, nosotros, ubicación…) ---------- */
  function setSlot(sel, html) { const n = $(sel); if (n) n.innerHTML = html; }
  function setSlotText(sel, txt) { const n = $(sel); if (n) n.textContent = txt; }

  function renderStatic() {
    const M = C.marca || {};
    document.title = `${M.nombre || "Asadero"} — ${M.sufijo || ""}`.replace(" — ", " — ").trim();

    setSlotText("[data-brand-name]", M.nombre || "Asadero");
    $$(".site-footer [data-brand-name]").forEach((n) => (n.textContent = M.nombre || ""));
    setSlotText("[data-brand-suffix]", M.sufijo || "");

    if (M.logoSrc) {
      setSlot("[data-brand-logo]", `<img src="${M.logoSrc}" alt="" width="40" height="40">`);
    }

    /* Portada */
    const P = C.portada || {};
    setSlotText("[data-hero-kicker]", P.kicker || "");
    if (P.titulo) setSlot("[data-hero-title]", P.titulo);
    setSlotText("[data-hero-lead]", P.lead || "");
    setSlotText("[data-hero-meta]", P.meta || "");
    setSlotText("[data-menu-lead]", (C.menu && C.menu.lead) || "");

    /* Enlaces "Cómo llegar" / Maps */
    const U = C.ubicacion || {};
    $$("[data-hero-cta-maps], [data-ubic-maps]").forEach((a) => {
      a.href = U.urlMapa || "#";
      a.setAttribute("aria-label", "Abrir la ubicación en Google Maps");
    });

    /* Nosotros */
    const N = C.nosotros || {};
    setSlotText("[data-about-title]", N.titulo || "");
    const aboutBox = $("[data-about-text]");
    if (aboutBox) {
      aboutBox.textContent = "";
      for (const p of N.parrafos || []) aboutBox.append(el("p", { text: p }));
    }
    const gal = $("[data-gallery]");
    if (gal) {
      gal.textContent = "";
      for (const g of N.galeria || []) {
        gal.append(el("figure", { class: "gallery-item" }, [
          el("img", { src: g.img, alt: g.alt || "", loading: "lazy", decoding: "async" }),
        ]));
      }
    }

    /* Ubicación */
    setSlotText("[data-ubic-direccion]", U.direccion || "");
    setSlotText("[data-ubic-referencia]", U.referencia || "");

    /* Horarios */
    const hours = $("[data-horarios]");
    if (hours) {
      hours.textContent = "";
      for (const h of C.horarios || []) {
        hours.append(el("div", { class: "hours-row" }, [
          el("dt", { text: h.dias }),
          el("dd", { text: h.horario }),
        ]));
      }
    }

    /* Contacto */
    const ct = C.contacto || {};
    const list = $("[data-contacto]");
    if (list) {
      list.textContent = "";
      if (ct.telefono && ct.telefono.href) {
        list.append(el("li", {}, [
          el("a", { href: ct.telefono.href, text: ct.telefono.etiqueta }),
        ]));
      }
      if (ct.email && ct.email.href) {
        list.append(el("li", {}, [
          el("a", { href: ct.email.href, text: ct.email.etiqueta }),
        ]));
      }
      if (U.direccion) list.append(el("li", { text: U.direccion }));
    }

    /* Redes */
    const soc = $("[data-social]");
    if (soc) {
      soc.textContent = "";
      for (const s of C.social || []) {
        soc.append(el("a", {
          class: "social-link", href: s.href, target: "_blank", rel: "noopener",
          "aria-label": s.nombre + " (abre en pestaña nueva)",
          html: icon(s.icono),
        }));
      }
    }

    /* Footer */
    setSlotText("[data-footer-tag]", (C.marca && C.marca.eslogan) || "");
    const credit = $("[data-footer-credit]");
    if (credit) {
      credit.textContent = "";
      if (C.creditos && C.creditos.mostrar) {
        credit.append(el("span", { html: C.creditos.texto || "" }));
      }
    }

    /* Aviso demo */
    const banner = $("#demo-banner");
    if (banner && C.demo && C.demo.activo) {
      setSlotText("[data-demo-text]", C.demo.aviso || "Sitio de demostración.");
      let dismissed = false;
      try { dismissed = sessionStorage.getItem("bd-demo-ok") === "1"; } catch (e) {}
      if (!dismissed) banner.hidden = false;
      $("[data-demo-dismiss]", banner).addEventListener("click", () => {
        banner.hidden = true;
        try { sessionStorage.setItem("bd-demo-ok", "1"); } catch (e) {}
      });
    }

    const note = $("[data-footer-note]");
    if (note) note.textContent = (C.creditos && C.creditos.notaDemo) || "";
  }

  /* ---------- menú ---------- */
  function renderChips() {
    const box = $("[data-chips]");
    if (!box) return;
    box.textContent = "";
    box.append(el("a", { class: "chip is-active", href: "#menu", "data-chip": "menu", text: "Todo" }));
    for (const c of categorias) {
      box.append(el("a", { class: "chip", href: "#" + c.id, "data-chip": c.id, text: c.nombre }));
    }
  }

  function cardAction(p) {
    const holder = el("div", { class: "card-actions" });
    fillAction(holder, p);
    return holder;
  }

  function fillAction(holder, p) {
    const qty = state.items.get(p.id) || 0;
    holder.textContent = "";
    if (!qty) {
      holder.append(el("button", {
        class: "btn btn-primary btn-sm", type: "button",
        "data-add": p.id, "aria-label": `Agregar ${p.nombre} al pedido`,
      }, [icon("plus"), el("span", { text: "Agregar" })]));
    } else {
      holder.append(el("div", { class: "stepper", role: "group", "aria-label": `Cantidad de ${p.nombre}` }, [
        el("button", { class: "step-btn", type: "button", "data-dec": p.id, "aria-label": `Quitar una unidad de ${p.nombre}` }, icon("minus")),
        el("span", { class: "step-qty", "aria-live": "polite", "aria-label": `${qty} en el pedido`, text: String(qty) }),
        el("button", { class: "step-btn", type: "button", "data-inc": p.id, "aria-label": `Agregar una unidad de ${p.nombre}` }, icon("plus")),
      ]));
    }
  }

  function card(p) {
    const media = el("figure", { class: "card-media" });
    if (p.img) {
      media.append(el("img", {
        src: p.img, alt: `${p.nombre} — foto`, loading: "lazy", decoding: "async",
        width: 800, height: 600, "data-product-img": p.id,
      }));
    }
    if (p.etiqueta) media.append(el("figcaption", { class: "badge", text: p.etiqueta }));

    const li = el("li", { class: "card reveal", "data-card": p.id });
    li.append(
      media,
      el("div", { class: "card-body" }, [
        el("h3", { class: "card-name", text: p.nombre }),
        el("p", { class: "card-desc", text: p.desc || "" }),
      ]),
      el("div", { class: "card-foot" }, [
        el("p", { class: "card-price", text: fmt(p.precio) }),
        cardAction(p),
      ])
    );
    return li;
  }

  function renderMenu() {
    const root = $("#menu-root");
    if (!root) return;
    root.textContent = "";
    for (const c of categorias) {
      const prods = (C.menu.productos || []).filter((p) => p.categoria === c.id);
      if (!prods.length) continue;
      const sec = el("section", { class: "menu-cat", id: c.id, "aria-labelledby": `${c.id}-t` });
      sec.append(el("header", { class: "menu-cat-head" }, [
        el("h3", { id: `${c.id}-t`, class: "menu-cat-title", text: c.nombre }),
      ]));
      const grid = el("ul", { class: "menu-grid" });
      for (const p of prods) grid.append(card(p));
      sec.append(grid);
      root.append(sec);
    }
    refreshCardControls();
  }

  function refreshCardControls(focusId) {
    $$("[data-card]").forEach((li) => {
      const id = li.getAttribute("data-card");
      const p = productos.get(id);
      if (!p) return;
      const qty = state.items.get(id) || 0;
      const holder = $(".card-actions", li);
      if (!holder) return;
      const before = holder.querySelector(".step-qty");
      if (qty === 0 && !holder.querySelector("[data-add]")) fillAction(holder, p);
      else if (qty > 0 && before) before.textContent = String(qty);
      else if (qty > 0) fillAction(holder, p);
      if (focusId === id) {
        const btn = holder.querySelector("[data-inc]");
        if (btn) btn.focus({ preventScroll: true });
      }
    });
  }

  /* imagen faltante → reemplazo con la marca (p. ej. foto aún sin cargar) */
  const PLACEHOLDER = "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3" preserveAspectRatio="xMidYMid slice">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#2C231B"/><stop offset="1" stop-color="#4a3423"/>` +
    `</linearGradient></defs><rect width="4" height="3" fill="url(#g)"/>` +
    `<g transform="translate(1.55,0.95) scale(0.0375)" fill="none" stroke="#E0A72E" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>` +
    `</g></svg>`
  );
  function watchImages() {
    document.addEventListener("error", (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (!img.hasAttribute("data-product-img") && !img.closest(".gallery-item") && !img.classList.contains("hero-img")) return;
      if (img.src === PLACEHOLDER) return;
      img.src = PLACEHOLDER;
      img.alt = "";
    }, true);
  }

  /* ---------- carrito ---------- */
  const cartLayer = $("[data-cart-layer]");
  const cartPanel = $(".cart", cartLayer);
  let lastFocus = null;

  function cartItemRow(p, qty) {
    const li = el("li", { class: "cart-item", "data-cart-item": p.id });
    const thumb = el("div", { class: "cart-thumb" });
    if (p.img) thumb.append(el("img", { src: p.img, alt: "", loading: "lazy", width: 96, height: 96 }));
    li.append(
      thumb,
      el("div", { class: "cart-item-info" }, [
        el("p", { class: "cart-item-name", text: p.nombre }),
        el("p", { class: "cart-item-unit muted", text: `${fmt(p.precio)} c/u` }),
        el("div", { class: "stepper" }, [
          el("button", { class: "step-btn", type: "button", "data-dec": p.id, "aria-label": `Quitar una unidad de ${p.nombre}` }, icon("minus")),
          el("span", { class: "step-qty", "aria-live": "polite", text: String(qty) }),
          el("button", { class: "step-btn", type: "button", "data-inc": p.id, "aria-label": `Agregar una unidad de ${p.nombre}` }, icon("plus")),
        ]),
      ]),
      el("div", { class: "cart-item-side" }, [
        el("p", { class: "cart-item-total", text: fmt(p.precio * qty) }),
        el("button", { class: "icon-btn trash", type: "button", "data-remove": p.id, "aria-label": `Eliminar ${p.nombre} del pedido` }, icon("trash")),
      ])
    );
    return li;
  }

  function renderCart(focus) {
    const wrap = $("[data-cart-items]");
    const foot = $("[data-cart-foot]");
    if (!wrap) return;
    wrap.textContent = "";
    const focusId = focus && focus.id;

    if (!state.items.size) {
      foot.hidden = true;
      wrap.append(el("div", { class: "cart-empty" }, [
        el("p", { class: "cart-empty-icon", html: icon("bag") }),
        el("p", { text: "Tu pedido está vacío." }),
        el("a", { class: "btn btn-outline btn-sm", href: "#menu", "data-close-cart-go": "" }, "Ver menú"),
      ]));
    } else {
      foot.hidden = false;
      const list = el("ul", { class: "cart-list" });
      for (const [id, qty] of state.items) {
        const p = productos.get(id);
        if (p) list.append(cartItemRow(p, qty));
      }
      wrap.append(list);
    }

    /* totales */
    const { subtotal } = totals();
    const feeRow = $("[data-fee-row]");
    const feeVal = $("[data-fee-value]");
    if (state.mode === "domicilio") {
      feeRow.hidden = false;
      const tarifa = C.entrega && C.entrega.tarifaDomicilio;
      feeVal.textContent = tarifa == null ? (C.entrega.textoSinTarifa || "Por confirmar") : fmt(tarifa);
    } else {
      feeRow.hidden = true;
    }
    setSlotText("[data-subtotal]", fmt(subtotal));

    /* radios + nota */
    $$("[data-mode]").forEach((r) => (r.checked = r.value === state.mode));
    const noteEl = $("[data-note]");
    if (noteEl && document.activeElement !== noteEl) noteEl.value = state.note;

    updateBadges();

    /* devuelve el foco al control que originó el cambio */
    if (focusId) {
      const btn = $(`[data-cart-item="${focusId}"] [data-inc]`);
      if (btn) btn.focus({ preventScroll: true });
    }
  }

  function updateBadges() {
    const { count } = totals();
    $$("[data-cart-count]").forEach((b) => {
      b.hidden = count === 0;
      b.textContent = String(count);
    });
    $$("[data-open-cart]").forEach((b) => {
      b.setAttribute("aria-label", count ? `Abrir mi pedido (${count} artículos)` : "Abrir mi pedido");
    });
    document.body.classList.toggle("has-items", count > 0);
  }

  function openCart() {
    if (!cartLayer) return;
    lastFocus = document.activeElement;
    cartLayer.classList.add("open");
    cartLayer.setAttribute("aria-hidden", "false");
    if ("inert" in cartLayer) cartLayer.inert = false;
    document.body.classList.add("cart-open");
    renderCart();
    const closeBtn = $("[data-close-cart]", cartPanel);
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    if (!cartLayer) return;
    cartLayer.classList.remove("open");
    cartLayer.setAttribute("aria-hidden", "true");
    if ("inert" in cartLayer) cartLayer.inert = true;
    document.body.classList.remove("cart-open");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- vista previa (demo) ---------- */
  const previewLayer = $("[data-preview-layer]");

  function openPreview() {
    if (!previewLayer) return;
    setSlotText("[data-preview-message]", buildMessage());
    /* el botón de confirmar solo se activa con número de WhatsApp configurado */
    const url = whatsappURL();
    const send = $("[data-confirm-send]", previewLayer);
    if (send) send.disabled = !url;
    const note = $("[data-preview-note]", previewLayer);
    if (note) {
      note.textContent = url
        ? ((C.pedidos && C.pedidos.notaVistaPrevia) || "Revisa tu pedido: al confirmar se abrirá WhatsApp con el mensaje listo para enviar.")
        : "Para activar el envío, configura el número en js/config.js → pedidos.whatsapp.";
    }
    previewLayer.classList.add("open");
    previewLayer.setAttribute("aria-hidden", "false");
    if ("inert" in previewLayer) previewLayer.inert = false;
    const target = (send && !send.disabled) ? send : $("[data-copy-message]", previewLayer);
    if (target) target.focus();
  }
  function closePreview() {
    if (!previewLayer) return;
    previewLayer.classList.remove("open");
    previewLayer.setAttribute("aria-hidden", "true");
    if ("inert" in previewLayer) previewLayer.inert = true;
    const back = $("[data-checkout]");
    if (back) back.focus();
  }

  /* ---------- mensaje y envío ---------- */
  function buildMessage() {
    const lines = [];
    lines.push(`Hola ${C.marca.nombre}: quiero hacer un pedido.`);
    lines.push("");
    for (const [id, qty] of state.items) {
      const p = productos.get(id);
      if (p) lines.push(`• ${qty} × ${p.nombre} — ${fmt(p.precio * qty)}`);
    }
    lines.push("");
    if (state.mode === "domicilio") {
      lines.push("Entrega: Domicilio");
      const tarifa = C.entrega && C.entrega.tarifaDomicilio;
      if (tarifa == null) lines.push(`Domicilio: ${C.entrega.textoSinTarifa || "Por confirmar"}`);
      else lines.push(`Domicilio: ${fmt(tarifa)}`);
    } else {
      lines.push(`Entrega: Recoger en el local (${C.ubicacion.direccion})`);
    }
    if (state.note.trim()) lines.push(`Nota: ${state.note.trim()}`);
    lines.push(`Subtotal: ${fmt(totals().subtotal)}`);
    lines.push("");
    lines.push("Quedo atento a la confirmación del pedido. ¡Gracias!");
    return lines.join("\n");
  }

  function whatsappURL() {
    const num = ((C.pedidos && C.pedidos.whatsapp) || "").replace(/\D/g, "");
    if (!num) return null;
    return `https://wa.me/${num}?text=${encodeURIComponent(buildMessage())}`;
  }

  /* El pedido siempre se previsualiza primero; al confirmar se abre
     WhatsApp con el mensaje ya escrito (el cliente solo lo envía). */
  function checkout() {
    if (!state.items.size) return;
    openPreview();
  }

  /* ---------- mutaciones del carrito ---------- */
  function addItem(id) {
    const q = state.items.get(id) || 0;
    if (q >= 99) return;
    state.items.set(id, q + 1);
    afterChange(id);
  }
  function decItem(id) {
    const q = state.items.get(id) || 0;
    if (q <= 1) state.items.delete(id);
    else state.items.set(id, q - 1);
    afterChange(id);
  }
  function removeItem(id) {
    state.items.delete(id);
    afterChange(id);
  }
  function afterChange(id) {
    save();
    refreshCardControls(id);
    if (document.body.classList.contains("cart-open")) renderCart(id ? { id } : null);
    else updateBadges();
  }

  /* ---------- eventos ---------- */
  function bind() {
    /* carrito: agregar / subir / bajar / eliminar */
    document.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const add = t.closest("[data-add]");
      const inc = t.closest("[data-inc]");
      const dec = t.closest("[data-dec]");
      const rem = t.closest("[data-remove]");
      if (add) addItem(add.getAttribute("data-add"));
      else if (inc) addItem(inc.getAttribute("data-inc"));
      else if (dec) decItem(dec.getAttribute("data-dec"));
      else if (rem) removeItem(rem.getAttribute("data-remove"));
    });

    /* abrir / cerrar carrito */
    $$("[data-open-cart]").forEach((b) => b.addEventListener("click", openCart));
    $$("[data-close-cart]", cartLayer).forEach((b) => b.addEventListener("click", closeCart));
    $("[data-cart-items]").addEventListener("click", (e) => {
      const go = e.target instanceof Element && e.target.closest("[data-close-cart-go]");
      if (go) closeCart();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (previewLayer.classList.contains("open")) { closePreview(); return; }
      if (cartLayer.classList.contains("open")) closeCart();
      else if (nav && nav.classList.contains("open")) closeNav();
    });

    /* foco dentro de los diálogos */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const open = previewLayer.classList.contains("open") ? previewLayer
        : cartLayer.classList.contains("open") ? cartPanel : null;
      if (!open) return;
      const focusables = $$("a[href], button:not([disabled]), textarea, input, [tabindex]:not([tabindex='-1'])", open)
        .filter((n) => n.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    });

    /* modo + nota */
    $$("[data-mode]").forEach((r) =>
      r.addEventListener("change", () => { state.mode = r.value; save(); renderCart(); })
    );
    const noteEl = $("[data-note]");
    noteEl.addEventListener("input", () => { state.note = noteEl.value; save(); });

    /* checkout */
    const co = $("[data-checkout]");
    co.addEventListener("click", checkout);

    /* etiqueta del botón según modo demo */
    const coLabel = $("[data-checkout-label]");
    if (coLabel && C.demo && C.demo.activo) coLabel.textContent = (C.pedidos && C.pedidos.textoBotonDemo) || "Previsualizar pedido";
    const disclaimer = $("[data-cart-disclaimer]");
    if (disclaimer && C.pedidos) disclaimer.textContent = C.pedidos.notaLegal || "";
    const confLabel = $("[data-confirm-label]");
    if (confLabel && C.pedidos && C.pedidos.textoConfirmar) confLabel.textContent = C.pedidos.textoConfirmar;

    /* vaciar */
    $("[data-clear-cart]").addEventListener("click", () => {
      state.items.clear();
      save();
      refreshCardControls();
      renderCart();
    });

    /* copiar mensaje */
    $("[data-copy-message]").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(buildMessage());
        const old = btn.innerHTML;
        btn.innerHTML = `${icon("check")} Copiado`;
        btn.disabled = true;
        setTimeout(() => { btn.innerHTML = old; btn.disabled = false; }, 1600);
      } catch (err) {
        /* sin permiso de portapapeles: no pasa nada */
      }
    });

    /* cerrar vista previa: botón X o fondo */
    $$("[data-close-preview]").forEach((b) => b.addEventListener("click", closePreview));

    /* confirmar pedido → WhatsApp con el mensaje listo para enviar */
    $("[data-confirm-send]").addEventListener("click", () => {
      const url = whatsappURL();
      if (!url) return;
      window.open(url, "_blank", "noopener");
      closePreview();
      closeCart();
    });

    /* navegación móvil */
    const toggle = $("[data-nav-toggle]");
    const nav = $("[data-nav]");
    function closeNav() {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
      document.body.classList.remove("nav-open");
    }
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", (open ? "Cerrar" : "Abrir") + " menú de navegación");
      document.body.classList.toggle("nav-open", open);
    });
    $$("[data-nav-link]").forEach((a) => a.addEventListener("click", closeNav));
    $(".nav-cta", nav).addEventListener("click", closeNav);

    /* sombra del encabezado */
    const header = $("#site-header");
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* chips activos según la categoría visible */
    const chips = $$("[data-chip]");
    const cats = $$(".menu-cat");
    if ("IntersectionObserver" in window && cats.length) {
      const chipObs = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          chips.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-chip") === entry.target.id));
          break;
        }
      }, { rootMargin: "-45% 0px -50% 0px" });
      cats.forEach((s) => chipObs.observe(s));
    }

    /* animaciones de aparición */
    const reveals = $$(".reveal");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      reveals.forEach((n) => n.classList.add("in"));
    } else {
      const obs = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        }
      }, { threshold: 0.12 });
      reveals.forEach((n) => obs.observe(n));
    }
  }

  /* ---------- arranque ---------- */
  load();
  renderStatic();
  renderChips();
  renderMenu();
  renderCart();
  bind();
  watchImages();
})();
