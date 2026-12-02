// Renderizador interactivo de mapas SVG (Argentina y Planisferio)
window.MapsUI = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function attachTooltip(container, svg) {
    // Only show hover tooltip on devices with real hover + fine pointer
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let tip = container.querySelector(".map-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "map-tooltip";
      container.appendChild(tip);
    }
    svg.addEventListener("mousemove", (e) => {
      const target = e.target.closest("[data-tooltip]");
      if (target && target.dataset.tooltip) {
        const rect = container.getBoundingClientRect();
        tip.textContent = target.dataset.tooltip;
        tip.style.left = `${e.clientX - rect.left}px`;
        tip.style.top = `${e.clientY - rect.top}px`;
        tip.classList.add("visible");
      } else {
        tip.classList.remove("visible");
      }
    });
    svg.addEventListener("mouseleave", () => tip.classList.remove("visible"));
  }

  /**
   * Touch-friendly Zoom (+ / - / Reset) & 1-finger pan when zoomed
   */
  function attachZoomControls(container, svg) {
    const [origX, origY, origW, origH] = svg.getAttribute("viewBox").split(" ").map(Number);
    let scale = 1;
    let vx = origX;
    let vy = origY;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startVx = 0;
    let startVy = 0;

    function applyViewBox() {
      const w = origW / scale;
      const h = origH / scale;
      vx = Math.max(origX, Math.min(origX + origW - w, vx));
      vy = Math.max(origY, Math.min(origY + origH - h, vy));
      svg.setAttribute("viewBox", `${vx.toFixed(1)} ${vy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      container.classList.toggle("is-zoomed", scale > 1.01);
      btnReset.classList.toggle("hidden", scale <= 1.01);
    }

    function zoomBy(factor) {
      const prevW = origW / scale;
      const prevH = origH / scale;
      const nextScale = Math.max(1, Math.min(3.5, scale * factor));
      if (nextScale === scale) return;
      const nextW = origW / nextScale;
      const nextH = origH / nextScale;
      vx += (prevW - nextW) / 2;
      vy += (prevH - nextH) / 2;
      scale = nextScale;
      applyViewBox();
    }

    const bar = document.createElement("div");
    bar.className = "map-zoom-controls";
    bar.innerHTML = `
      <button type="button" class="zoom-btn" data-z="in" aria-label="Acercar mapa">+</button>
      <button type="button" class="zoom-btn" data-z="out" aria-label="Alejar mapa">−</button>
      <button type="button" class="zoom-btn hidden" data-z="reset" aria-label="Restablecer zoom">↺</button>
    `;
    const btnReset = bar.querySelector('[data-z="reset"]');
    bar.querySelector('[data-z="in"]').addEventListener("click", (e) => { e.stopPropagation(); zoomBy(1.45); });
    bar.querySelector('[data-z="out"]').addEventListener("click", (e) => { e.stopPropagation(); zoomBy(1 / 1.45); });
    btnReset.addEventListener("click", (e) => {
      e.stopPropagation();
      scale = 1;
      vx = origX;
      vy = origY;
      applyViewBox();
    });
    container.appendChild(bar);

    // 1-finger pan when zoomed
    svg.addEventListener("pointerdown", (e) => {
      if (scale <= 1.01) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      startVx = vx;
      startVy = vy;
    });

    svg.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 7) moved = true;
      if (!moved) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const curW = origW / scale;
      const curH = origH / scale;
      vx = startVx - (dx / rect.width) * curW;
      vy = startVy - (dy / rect.height) * curH;
      applyViewBox();
    });

    const endDrag = () => { dragging = false; };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    // Suppress accidental click right after dragging the zoomed map
    svg.addEventListener("click", (e) => {
      if (moved) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    }, true);
  }

  /**
   * Render Argentina Political Map
   * opts: { interactive, showShortLabels, showTooltips, highlightId, onSelect(id) }
   */
  function renderArgentina(container, opts = {}) {
    container.innerHTML = "";
    container.classList.add("arg-aspect");

    const data = window.MAPS_DATA.argentina;
    const provMeta = new Map(window.GEO_DATA.provinces.map((p) => [p.id, p]));
    const svg = el("svg", { viewBox: data.viewBox, role: "img", "aria-label": "Mapa político de Argentina" }, container);

    // Subtle ocean compass / caption
    el("text", { x: 405, y: 575, class: "map-label ocean-lbl", style: "font-size:10px;opacity:0.65" }, svg).textContent = "MAR ARGENTINO";
    el("text", { x: 405, y: 590, class: "map-label ocean-lbl", style: "font-size:9px;opacity:0.55" }, svg).textContent = "OCÉANO ATLÁNTICO";

    const provGroup = el("g", { class: "arg-provinces" }, svg);
    const labelGroup = el("g", { class: "arg-labels" }, svg);
    const revealGroup = el("g", { class: "arg-reveal" }, svg);

    let cabaGeo = null;

    for (const p of data.provinces) {
      if (p.id === "caba") {
        cabaGeo = p;
        continue; // Rendered after Buenos Aires + callout box so it's always easy to click
      }
      const meta = provMeta.get(p.id);
      const path = el("path", {
        d: p.path,
        class: opts.interactive ? "geo-region" : "geo-region static-land",
        "data-id": p.id,
        "data-cx": p.cx,
        "data-cy": p.cy,
      }, provGroup);

      if (opts.showTooltips && meta) {
        path.dataset.tooltip = `${meta.name} · Cap: ${meta.capital}`;
      }
      if (opts.highlightId === p.id) {
        path.classList.add("state-target");
      }
      if (opts.interactive && opts.onSelect) {
        path.addEventListener("click", () => opts.onSelect(p.id));
      }

      if (opts.showShortLabels && meta) {
        const t = el("text", { x: p.cx, y: p.cy + 3, class: "map-label" }, labelGroup);
        t.textContent = meta.short;
      }
    }

    // Render CABA polygon + clickable Callout Box to the right of Buenos Aires
    if (cabaGeo) {
      const meta = provMeta.get("caba");
      const cabaPath = el("path", {
        d: cabaGeo.path,
        class: opts.interactive ? "geo-region" : "geo-region static-land",
        "data-id": "caba",
        "data-cx": cabaGeo.cx,
        "data-cy": cabaGeo.cy,
      }, provGroup);

      // Leader line from CABA dot to callout box
      el("line", {
        x1: cabaGeo.cx + 2,
        y1: cabaGeo.cy,
        x2: 410,
        y2: 268,
        stroke: "#586475",
        "stroke-width": 1.2,
        "stroke-dasharray": "3 2",
      }, provGroup);

      const cabaBox = el("rect", {
        x: 410,
        y: 254,
        width: 78,
        height: 28,
        class: opts.interactive ? "caba-callout-box" : "caba-callout-box static-land",
        "data-id": "caba",
        "data-cx": 449,
        "data-cy": 268,
      }, provGroup);

      const cabaLbl = el("text", { x: 449, y: 272, class: "map-label", style: "font-size:10px" }, labelGroup);
      cabaLbl.textContent = opts.showShortLabels || opts.showTooltips ? "CABA" : "★";

      if (opts.showTooltips && meta) {
        cabaPath.dataset.tooltip = `${meta.name} (Capital del país)`;
        cabaBox.dataset.tooltip = `${meta.name} (Capital del país)`;
      }
      if (opts.highlightId === "caba") {
        cabaPath.classList.add("state-target");
        cabaBox.classList.add("state-target");
      }
      if (opts.interactive && opts.onSelect) {
        cabaPath.addEventListener("click", () => opts.onSelect("caba"));
        cabaBox.addEventListener("click", () => opts.onSelect("caba"));
      }
    }

    if (opts.showTooltips) attachTooltip(container, svg);
    attachZoomControls(container, svg);
    return { svg, revealGroup };
  }

  /**
   * Render World Planisferio Map
   * opts: {
   *   activeLayer: 'continents' | 'oceans' | 'lines' | 'all',
   *   interactive: boolean,
   *   showLabels: boolean,
   *   showTooltips: boolean,
   *   highlightId: string | null,
   *   onSelect(id, kind)
   * }
   */
  function renderWorld(container, opts = {}) {
    container.innerHTML = "";
    container.classList.remove("arg-aspect");

    const data = window.MAPS_DATA.world;
    const contMeta = new Map(window.GEO_DATA.continents.map((c) => [c.id, c]));
    const oceanMeta = new Map(window.GEO_DATA.oceans.map((o) => [o.id, o]));
    const lineMeta = new Map(window.GEO_DATA.imaginaryLines.map((l) => [l.id, l]));

    const svg = el("svg", { viewBox: data.viewBox, role: "img", "aria-label": "Planisferio interactivo" }, container);

    // Subtle graticule background lines
    const gridG = el("g", { opacity: "0.22" }, svg);
    for (let x = 100; x < 1000; x += 100) {
      el("line", { x1: x, y1: 0, x2: x, y2: 500, stroke: "#6993B3", "stroke-width": 0.7 }, gridG);
    }
    for (let y = 50; y < 500; y += 50) {
      el("line", { x1: 0, y1: y, x2: 1000, y2: y, stroke: "#6993B3", "stroke-width": 0.7 }, gridG);
    }

    const oceansG = el("g", { class: "world-oceans" }, svg);
    const contsG = el("g", { class: "world-continents" }, svg);
    const linesG = el("g", { class: "world-lines" }, svg);
    const labelsG = el("g", { class: "world-labels" }, svg);
    const revealGroup = el("g", { class: "world-reveal" }, svg);

    const oceansClickable = opts.interactive && (opts.activeLayer === "oceans" || opts.activeLayer === "all");
    const contsClickable = opts.interactive && (opts.activeLayer === "continents" || opts.activeLayer === "all");
    const linesClickable = opts.interactive && (opts.activeLayer === "lines" || opts.activeLayer === "all");

    // 1. Oceans layer (underneath continents so clicking land clicks continent!)
    if (opts.activeLayer === "oceans" || opts.activeLayer === "all") {
      for (const o of window.GEO_DATA.oceans) {
        const rects = [];
        for (const b of o.boxes) {
          const r = el("rect", {
            x: b.x,
            y: b.y,
            width: b.w,
            height: b.h,
            class: oceansClickable ? "geo-ocean" : "geo-ocean",
            "data-id": o.id,
            "data-kind": "ocean",
            "data-cx": b.lx,
            "data-cy": b.ly,
          }, oceansG);
          if (!oceansClickable) r.style.pointerEvents = "none";
          if (opts.showTooltips) r.dataset.tooltip = o.name;
          rects.push(r);
        }
        // Link hover & click across split boxes (e.g. Pacific left & right)
        if (oceansClickable) {
          rects.forEach((r) => {
            r.addEventListener("mouseenter", () => rects.forEach((x) => x.classList.add("hover-linked")));
            r.addEventListener("mouseleave", () => rects.forEach((x) => x.classList.remove("hover-linked")));
            r.addEventListener("click", () => opts.onSelect && opts.onSelect(o.id, "ocean"));
          });
        }
        if (opts.showLabels && opts.activeLayer === "oceans") {
          for (const b of o.boxes) {
            const t = el("text", { x: b.lx, y: b.ly, class: "map-label ocean-lbl" }, labelsG);
            t.textContent = o.name.replace("Océano ", "");
          }
        }
      }
    }

    // 2. Continents layer
    for (const c of data.continents) {
      const meta = contMeta.get(c.id);
      const path = el("path", {
        d: c.path,
        class: contsClickable ? "geo-region" : "geo-region static-land",
        "data-id": c.id,
        "data-kind": "continent",
        "data-cx": c.cx,
        "data-cy": c.cy,
      }, contsG);

      if (opts.showTooltips && meta && (opts.activeLayer === "continents" || opts.activeLayer === "all")) {
        path.dataset.tooltip = meta.name;
      }
      if (opts.highlightId === c.id) {
        path.classList.add("state-target");
      }
      if (contsClickable && opts.onSelect) {
        path.addEventListener("click", () => opts.onSelect(c.id, "continent"));
      }
      if (opts.showLabels && meta && opts.activeLayer === "continents") {
        const t = el("text", { x: c.cx, y: c.cy, class: "map-label", style: "font-size:13px" }, labelsG);
        t.textContent = meta.name.toUpperCase();
      }
    }

    // 3. Imaginary Lines layer
    const showLines = opts.activeLayer === "lines" || opts.showReferenceLines;
    if (showLines) {
      for (const l of data.lines) {
        const meta = lineMeta.get(l.id);
        const g = el("g", {
          class: linesClickable ? "geo-line-group" : "geo-line-group",
          "data-id": l.id,
          "data-kind": "line",
        }, linesG);
        if (!linesClickable) g.style.pointerEvents = "none";
        if (opts.showTooltips && meta) g.dataset.tooltip = `${meta.name} (${meta.degrees})`;

        const isMajor = l.id === "ecuador" || l.id === "greenwich";
        if (l.type === "horizontal") {
          el("line", { x1: 0, y1: l.y, x2: 1000, y2: l.y, class: "geo-line-hit" }, g);
          el("line", { x1: 0, y1: l.y, x2: 1000, y2: l.y, class: isMajor ? "geo-line-vis major" : "geo-line-vis" }, g);
          if (opts.showLabels && opts.activeLayer === "lines") {
            const lbl = el("text", { x: 14, y: l.y - 6, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = `${meta ? meta.name : l.id} (${l.lat})`;
          } else if (opts.showDegreeHints && opts.activeLayer === "lines") {
            const lbl = el("text", { x: 12, y: l.y - 5, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = l.lat;
          }
        } else if (l.type === "vertical") {
          el("line", { x1: l.x, y1: 0, x2: l.x, y2: 500, class: "geo-line-hit" }, g);
          el("line", { x1: l.x, y1: 0, x2: l.x, y2: 500, class: "geo-line-vis major" }, g);
          if (opts.showLabels && opts.activeLayer === "lines") {
            const lbl = el("text", { x: l.x + 8, y: 24, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = `${meta ? meta.name : l.id} (${l.lon})`;
          } else if (opts.showDegreeHints && opts.activeLayer === "lines") {
            const lbl = el("text", { x: l.x + 8, y: 22, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = l.lon;
          }
        } else if (l.type === "vertical-edges") {
          for (const ex of [l.x1, l.x2]) {
            el("line", { x1: ex, y1: 0, x2: ex, y2: 500, class: "geo-line-hit" }, g);
            el("line", { x1: ex, y1: 0, x2: ex, y2: 500, class: "geo-line-vis" }, g);
          }
          if (opts.showLabels && opts.activeLayer === "lines") {
            const lbl = el("text", { x: 825, y: 24, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = "Antimeridiano (180°)";
          } else if (opts.showDegreeHints && opts.activeLayer === "lines") {
            const lbl = el("text", { x: 956, y: 22, class: "map-label line-lbl" }, labelsG);
            lbl.textContent = "180°";
          }
        }

        if (opts.highlightId === l.id) g.classList.add("state-selected");
        if (linesClickable && opts.onSelect) {
          g.addEventListener("click", () => opts.onSelect(l.id, "line"));
        }
      }
    }

    if (opts.showTooltips) attachTooltip(container, svg);
    attachZoomControls(container, svg);
    return { svg, revealGroup };
  }

  /**
   * Mark right/wrong elements on SVG and draw crisp reveal labels
   */
  function markResult(mapHandle, { correctId, wrongId, correctLabel, wrongLabel }) {
    const { svg, revealGroup } = mapHandle;
    if (!svg) return;

    // Disable further clicking
    svg.querySelectorAll(".geo-region, .geo-ocean, .geo-line-group, .caba-callout-box").forEach((n) => {
      n.style.pointerEvents = "none";
    });

    if (wrongId && wrongId !== correctId) {
      const wrongNodes = svg.querySelectorAll(`[data-id="${wrongId}"]`);
      wrongNodes.forEach((n) => n.classList.add("state-wrong"));
      if (wrongLabel && wrongNodes.length > 0) {
        addRevealLabel(svg, revealGroup, wrongNodes[0], wrongLabel, "reveal-wrong");
      }
    }

    if (correctId) {
      const rightNodes = svg.querySelectorAll(`[data-id="${correctId}"]`);
      rightNodes.forEach((n) => {
        n.classList.remove("state-target");
        n.classList.add("state-correct");
      });
      if (correctLabel && rightNodes.length > 0) {
        addRevealLabel(svg, revealGroup, rightNodes[0], correctLabel, "reveal-correct");
      }
    }
  }

  function addRevealLabel(svg, revealGroup, node, text, cls) {
    let x = parseFloat(node.getAttribute("data-cx"));
    let y = parseFloat(node.getAttribute("data-cy"));
    if (isNaN(x) || isNaN(y)) {
      // It's a line group
      const line = node.querySelector(".geo-line-vis");
      if (line) {
        const x1 = parseFloat(line.getAttribute("x1"));
        const y1 = parseFloat(line.getAttribute("y1"));
        const x2 = parseFloat(line.getAttribute("x2"));
        const y2 = parseFloat(line.getAttribute("y2"));
        x = (x1 + x2) / 2;
        y = (y1 + y2) / 2;
        if (x < 40) x = 135;
        if (x > 960) x = 865;
        if (y1 === y2) y = y1 - 8;
        else y = 60;
      } else {
        x = 260;
        y = 250;
      }
    }
    // Keep inside viewBox margins
    const vb = svg.getAttribute("viewBox").split(" ").map(Number);
    const maxW = vb[2] || 1000;
    const clampedX = Math.max(75, Math.min(maxW - 75, x));
    const clampedY = Math.max(22, y);
    const t = el("text", { x: clampedX, y: clampedY, class: `map-label ${cls}` }, revealGroup);
    t.textContent = text;
  }

  function setSelected(svg, id) {
    if (!svg) return;
    svg.querySelectorAll(".state-selected").forEach((n) => n.classList.remove("state-selected"));
    if (id) {
      svg.querySelectorAll(`[data-id="${id}"]`).forEach((n) => n.classList.add("state-selected"));
    }
  }

  return { renderArgentina, renderWorld, markResult, setSelected };
})();
