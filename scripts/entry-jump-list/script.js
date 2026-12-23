// SPDX-License-Identifier: GPL-3.0-or-later
(() => {
  "use strict";

  // Defaults for each new Search page. Edge: left, right, top or bottom.
  const defaults = { edge: "left", width: 184, rows: 1, readings: true, pitch: true, graphs: false };

  if (!/^(moz|chrome)-extension:$/.test(location.protocol) || !document.body?.matches(".search-page")) return;
  const dock = document.getElementById("search-results");
  if (!dock || document.getElementById("entry-jump-list")) return;

  const options = { ...defaults };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const style = document.createElement("style");
  style.textContent = `
    #search-results.ejl-active { position: relative; margin: var(--ejl-margin); }
    #entry-jump-list, #ejl-options {
      font: 500 13px/1.4 system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      user-select: none;
    }
    #entry-jump-list {
      position: absolute; display: flex; flex-direction: column; gap: 4px;
      width: var(--ejl-width); height: 100%; top: 0;
    }
    #entry-jump-list[hidden] { display: none; }
    #entry-jump-list[data-edge=left] { right: calc(100% + 12px); }
    #entry-jump-list[data-edge=right] { left: calc(100% + 12px); }
    #entry-jump-list[data-edge=top] { top: auto; bottom: calc(100% + 12px); }
    #entry-jump-list[data-edge=bottom] { top: calc(100% + 12px); }
    #entry-jump-list .ejl-bar {
      display: flex; align-items: center; gap: 8px; padding-left: 8px;
      color: var(--text-dim); font-weight: 600;
    }
    #entry-jump-list .ejl-count { font-size: 12px; font-weight: 400; margin-left: auto; }
    :is(#entry-jump-list, #ejl-options) button {
      font: inherit; color: inherit; background: transparent; border: 0;
      border-radius: 7px; cursor: pointer; padding: 0;
    }
    :is(#entry-jump-list, #ejl-options) button:hover { background: var(--surface); color: var(--text); }
    :is(#entry-jump-list, #ejl-options) button:focus-visible { outline-offset: -2px !important; }
    #entry-jump-list .ejl-settings {
      width: 30px; height: 30px; display: grid; place-items: center;
      font-size: 15px; letter-spacing: 1px;
    }
    #entry-jump-list .ejl-list {
      display: flex; flex-direction: column; gap: 3px;
      overflow: hidden auto; min-height: 0; overscroll-behavior: contain;
      scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent;
    }
    #entry-jump-list .ejl-item {
      flex: none; display: flex; gap: 8px; align-items: baseline;
      text-align: left; padding: 7px 9px; min-height: 37px;
    }
    #entry-jump-list .ejl-index { color: var(--text-dim); font-size: 11px; font-weight: 400; }
    #entry-jump-list .ejl-word {
      min-width: 0; font: 500 17px/1.4 "Noto Sans CJK JP", "Noto Sans JP", system-ui, sans-serif;
      color: var(--ejl-pitch, inherit); overflow-wrap: anywhere; text-wrap: balance;
    }
    #entry-jump-list .ejl-reading {
      display: block; font-size: 13px; font-weight: 400; color: var(--text-dim);
    }
    #entry-jump-list .ejl-graph {
      flex: none; align-self: center; margin-left: auto; max-width: 46%;
      height: 22px; color: var(--ejl-pitch, inherit); pointer-events: none;
      fill: none; stroke: currentColor; stroke-width: 5;
    }
    #entry-jump-list .ejl-graph .pronunciation-graph-line-tail { stroke-dasharray: 7 6; }
    #entry-jump-list .ejl-graph .pronunciation-graph-dot { fill: currentColor; stroke: none; }
    #entry-jump-list .ejl-graph .pronunciation-graph-dot-downstep2 { fill: currentColor; stroke: none; }
    #entry-jump-list.ejl-strip .ejl-graph { max-width: 96px; }
    #entry-jump-list button[aria-current], #ejl-options button[aria-pressed=true] {
      background: var(--accent-soft); color: var(--accent);
    }
    #entry-jump-list button[aria-current] { box-shadow: inset 2px 0 var(--accent-fill); }
    #entry-jump-list button[aria-current] .ejl-index { color: var(--accent); }
    #entry-jump-list .ejl-grip {
      position: absolute; inset: 0 -12px 0 auto; width: 12px;
      cursor: col-resize; touch-action: none; display: grid; place-items: center;
    }
    #entry-jump-list[data-edge=right] .ejl-grip { left: -12px; }
    #entry-jump-list .ejl-grip::after {
      content: ""; width: 3px; height: 36px; border-radius: 3px; background: var(--border-strong);
    }
    #entry-jump-list .ejl-grip:is(:hover,:active,:focus-visible)::after { background: var(--accent); }
    #entry-jump-list.ejl-strip {
      flex-direction: row; align-items: start; width: 100%; height: var(--ejl-height);
    }
    #entry-jump-list.ejl-strip .ejl-bar { padding: 3px 0; }
    #entry-jump-list.ejl-strip .ejl-bar span { display: none; }
    #entry-jump-list.ejl-strip .ejl-list {
      display: grid; grid-auto-flow: column; grid-auto-columns: max-content;
      grid-template-rows: repeat(var(--ejl-rows), 36px); justify-content: start;
      overflow: auto hidden; width: 100%; height: 100%; gap: 3px 4px;
    }
    #entry-jump-list.ejl-strip .ejl-item {
      min-height: 0; align-items: center; white-space: nowrap; padding: 4px 8px; gap: 6px;
    }
    #entry-jump-list.ejl-strip .ejl-word { white-space: nowrap; font-size: 16px; }
    #entry-jump-list.ejl-strip .ejl-reading { display: inline; margin-left: 6px; }
    #entry-jump-list.ejl-strip button[aria-current] { box-shadow: inset 0 -2px var(--accent-fill); }
    #entry-jump-list.ejl-strip .ejl-grip {
      inset: auto 0 -12px; height: 12px; width: auto; cursor: row-resize;
    }
    #entry-jump-list[data-edge=bottom] .ejl-grip { top: -12px; bottom: auto; }
    #entry-jump-list.ejl-strip .ejl-grip::after { width: 36px; height: 3px; }
    #ejl-options {
      position: fixed; inset: auto; margin: 0; width: min(266px, 96vw); padding: 12px;
      max-height: 90vh; border-radius: 12px; border: 1px solid var(--border-strong);
      background: var(--surface); box-shadow: 0 6px 22px #0003;
    }
    #ejl-options .ejl-edges { display: grid; grid-template-columns: repeat(4,1fr); gap: 2px; margin: 8px 0; }
    #ejl-options button { padding: 7px 2px; }
    #ejl-options button:disabled { opacity: .48; cursor: default; }
    #ejl-options button:hover { background: var(--bg); }
    #ejl-options label { display: flex; gap: 8px; align-items: center; min-height: 30px; cursor: pointer; }
    #ejl-options input { accent-color: var(--accent-fill); }
    #ejl-options .ejl-reset { font-size: 12px; color: var(--accent); padding-inline: 6px; }
    @media (forced-colors: active) {
      #entry-jump-list [aria-current], #ejl-options [aria-pressed=true] { outline: 2px solid Highlight; outline-offset: -2px; }
      #entry-jump-list .ejl-grip::after { background: ButtonText; }
    }
  `;
  document.head.append(style);

  function make(tag, part, text) {
    const el = document.createElement(tag);
    if (part) el.className = "ejl-" + part;
    if (text != null) el.textContent = text;
    if (tag === "button") el.type = "button";
    return el;
  }

  const nav = make("nav");
  nav.id = "entry-jump-list";
  nav.hidden = true;
  nav.setAttribute("aria-label", "Entry jump list");
  const bar = make("div", "bar");
  const count = make("span", "count");
  const settings = make("button", "settings", "•••");
  settings.title = "Entry list options";
  settings.setAttribute("aria-label", settings.title);
  bar.append(make("span", null, "Entries"), count, settings);
  const list = make("div", "list");
  const grip = make("div", "grip");
  grip.tabIndex = 0;
  grip.setAttribute("role", "separator");
  grip.setAttribute("aria-label", "Resize entry list");
  grip.title = "Drag or use arrow keys to resize. Double-click to reset.";
  nav.append(bar, list, grip);
  dock.prepend(nav);

  const menu = make("div");
  menu.id = "ejl-options";
  menu.popover = "auto";
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", settings.title);
  settings.popoverTargetElement = menu;
  const edges = make("div", "edges");
  menu.append(make("strong", null, "Position"), edges);
  for (const edge of ["left", "right", "top", "bottom"]) {
    const button = make("button", null, edge[0].toUpperCase() + edge.slice(1));
    button.value = edge;
    button.onclick = () => {
      options.edge = edge;
      menu.hidePopover();
      layout();
      settings.focus({ preventScroll: true });
    };
    edges.append(button);
  }
  for (const [key, text] of [["readings", "Readings"], ["pitch", "Pitch colors"], ["graphs", "Pitch graphs"]]) {
    const label = make("label");
    const input = make("input");
    input.type = "checkbox";
    input.name = key;
    input.onchange = () => {
      options[key] = input.checked;
      refresh();
    };
    label.append(input, text);
    menu.append(label);
  }
  const reset = make("button", "reset", "Reset defaults");
  reset.onclick = () => {
    Object.assign(options, defaults);
    menu.hidePopover();
    refresh();
  };
  menu.append(reset);
  document.body.append(menu);

  function positionMenu() {
    if (!menu.matches(":popover-open")) return;
    const box = settings.getBoundingClientRect();
    menu.style.left = clamp(box.right - menu.offsetWidth, 6, innerWidth - menu.offsetWidth - 6) + "px";
    const top = box.bottom + 4 + menu.offsetHeight <= innerHeight - 6
      ? box.bottom + 4 : box.top - menu.offsetHeight - 4;
    menu.style.top = Math.max(6, top) + "px";
  }
  menu.ontoggle = positionMenu;

  let edge, strip, size, limit, minimum;
  function layout() {
    if (nav.hidden) return;
    const side = options.edge === "left" || options.edge === "right";
    edge = side && innerWidth < 640 ? "top" : options.edge;
    strip = edge === "top" || edge === "bottom";
    const body = getComputedStyle(document.body);
    const gutter = parseFloat(edge === "right" ? body.paddingRight : body.paddingLeft);
    const available = innerHeight - dock.getBoundingClientRect().top + (nav.dataset.edge === "top" ? nav.offsetHeight + 12 : 0);
    minimum = strip ? 1 : 146;
    limit = strip ? clamp(Math.floor((available - 210) / 39), 1, 4) : Math.floor(innerWidth * 0.42);
    size = clamp(strip ? options.rows : options.width, minimum, limit);
    const height = strip ? size * 39 + 7 : 0;
    const margin = strip ? height + 12 : Math.max(0, 24 + size - gutter);
    nav.dataset.edge = edge;
    nav.classList.toggle("ejl-strip", strip);
    nav.style.setProperty("--ejl-width", strip ? "100%" : size + "px");
    nav.style.setProperty("--ejl-height", height + "px");
    nav.style.setProperty("--ejl-rows", strip ? size : 1);
    dock.style.setProperty("--ejl-margin", ["top","right","bottom","left"].map(s => s === edge ? margin + "px" : "0").join(" "));
    dock.classList.add("ejl-active");
    grip.setAttribute("aria-orientation", strip ? "horizontal" : "vertical");
    grip.setAttribute("aria-valuemin", minimum);
    grip.setAttribute("aria-valuemax", limit);
    grip.setAttribute("aria-valuenow", size);
    grip.setAttribute("aria-valuetext", size + (strip ? " rows" : " pixels"));
    for (const button of edges.children) {
      button.disabled = innerWidth < 640 && (button.value === "left" || button.value === "right");
      button.setAttribute("aria-pressed", button.value === edge);
    }
    for (const input of menu.querySelectorAll("input")) input.checked = options[input.name];
    positionMenu();
    requestAnimationFrame(syncPosition);
  }

  // Moving to the opposite edge can leave the dock's size unchanged, so
  // Hachidori's ResizeObserver doesn't update the fixed popup coordinates.
  function syncPosition() {
    if (!popup?.isConnected || popup.hidden || nav.hidden) return;
    const box = dock.getBoundingClientRect();
    const rect = popup.getBoundingClientRect();
    const ratio = parseFloat(getComputedStyle(popup).width) / rect.width;
    if (!Number.isFinite(ratio)) return;
    if (Math.abs(rect.left - box.left) > 1) popup.style.left = box.left * ratio + "px";
    if (Math.abs(rect.top - box.top) > 1) popup.style.top = box.top * ratio + "px";
    buttons[selected]?.scrollIntoView({block: "nearest", inline: "nearest"});
  }
  window.addEventListener("resize", layout);

  const direction = () => edge === "right" || edge === "bottom" ? -1 : 1;
  const coordinate = e => strip ? e.clientY : e.clientX;
  function resizeTo(value) {
    options[strip ? "rows" : "width"] = clamp(Math.round(value), minimum, limit);
    layout();
  }
  let drag;
  grip.onpointerdown = event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = { id: event.pointerId, from: coordinate(event), size };
    grip.setPointerCapture(event.pointerId);
  };
  grip.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    resizeTo(drag.size + direction() * (coordinate(event) - drag.from) / (strip ? 39 : 1));
  };
  grip.onlostpointercapture = () => { drag = null; };
  grip.ondblclick = () => resizeTo(strip ? defaults.rows : defaults.width);
  grip.onkeydown = event => {
    const delta = strip ? {ArrowUp: -1, ArrowDown: 1} : {ArrowLeft: -12, ArrowRight: 12};
    if (!Object.hasOwn(delta, event.key)) return;
    event.preventDefault();
    resizeTo(size + direction() * delta[event.key]);
  };

  const hd = ".gsm-hoshidicts-";
  const header = ":scope > " + hd + "entry-header";
  const expression = ":scope > " + hd + "headword > " + hd + "expression";
  let root, popup, port, panel, pinned;
  let entries = [], buttons = [], selected = -1;
  let frame = 0, correction = 0;

  function showCurrent() {
    const index = Number(pinned?.dataset.shownResult || 0);
    if (index === selected || !buttons[index]) return;
    const old = buttons[selected];
    if (old) {
      old.removeAttribute("aria-current");
      old.tabIndex = -1;
    }
    selected = index;
    const button = buttons[index];
    button.tabIndex = 0;
    button.setAttribute("aria-current", "location");
    count.textContent = (index + 1) + " / " + entries.length;
    if (old && document.activeElement === old) button.focus({preventScroll: true});
    button.scrollIntoView({block: "nearest", inline: "nearest", behavior: "instant"});
  }

  const accents = { heiban: "平板", atamadaka: "頭高", nakadaka: "中高", odaka: "尾高", kifuku: "起伏" };
  function pitchGraph(name, entry, reading) {
    const api = globalThis.HDGlossary;
    const contour = name.querySelector("[data-pitch-position]");
    const morae = contour?.querySelectorAll("[data-pitch-level], .pronunciation-mora");
    if (morae?.length && api?.createPronunciationGraph) {
      const levels = Array.from(morae, ({dataset: d}) => (d.pitchLevel || d.pitch) === "high" ? "H" : "L");
      const {pitchNext, pitchTransition} = morae[morae.length - 1].dataset;
      // The extra point represents a following particle, including a final drop.
      const tail = pitchNext ? pitchNext === "high" : pitchTransition ? pitchTransition === "rise" : levels.at(-1) === "H";
      return api.createPronunciationGraph(document, morae, levels.join("") + (tail ? "H" : "L"));
    }

    // With headword contours disabled, use a single unambiguous dictionary pattern.
    const pitches = [...entry.querySelectorAll(":scope > " + hd + "pitch-metadata .pronunciation")]
      .filter(p => p.dataset.pitchCategory === name.dataset.pitchCategory);
    const patterns = new Set(pitches.map(p => p.dataset.pitchAccentDownstepPosition));
    if (patterns.size !== 1) return null;
    const graph = pitches[0].querySelector("svg.pronunciation-graph");
    if (graph) return graph.cloneNode(true);
    const raw = pitches[0].dataset.pitchAccentDownstepPosition;
    if (!raw || !api?.createPronunciationGraph || !api.buildPitchAccentMorae) return null;
    const pattern = /^\d+$/.test(raw) ? Number(raw) : raw;
    const parts = api.buildPitchAccentMorae(reading, pattern);
    return parts ? api.createPronunciationGraph(document, parts, pattern) : null;
  }

  function showPitch(button, name, entry, reading) {
    const category = name?.dataset.pitchCategory;
    if (!Object.hasOwn(accents, category)) return;
    if (options.pitch) {
      const css = getComputedStyle(name);
      const color = root.host.hasAttribute("data-hoshidicts-pitch-colors")
        ? css.color : css.getPropertyValue("--hoshidicts-pitch-category");
      if (color) button.style.setProperty("--ejl-pitch", color);
    }
    button.title += " · " + accents[category];
    if (!options.graphs) return;
    const graph = pitchGraph(name, entry, reading);
    if (!graph) return;
    graph.classList.add("ejl-graph");
    graph.setAttribute("role", "img");
    graph.setAttribute("aria-label", accents[category]);
    graph.setAttribute("width", Math.min(104, graph.viewBox.baseVal.width * 0.22));
    button.append(graph);
  }

  function entryButton(entry, i) {
    // The first headword stays in the toolbar, hidden behind the pinned one.
    const word = entry.dataset.expression || String(i + 1);
    const owner = i === 0 ? pinned : entry.querySelector(header);
    const name = owner?.querySelector(expression) ||
      (i === Number(pinned.dataset.shownResult) ? pinned.querySelectorAll(expression)[1] : null);
    const label = name?.getAttribute("aria-label") || "";
    const revealed = !popup.hasAttribute("data-definition-blur-state");
    const kana = label.startsWith(word + ", ") ? label.slice(word.length + 2) : "";
    const reading = revealed && options.readings ? kana : "";
    const button = make("button", "item");
    button.tabIndex = -1;
    button.title = reading ? word + " 〈" + reading + "〉" : word;
    const text = make("span", "word", word);
    text.lang = name?.lang || "ja";
    if (reading) text.append(make("span", "reading", reading));
    button.append(make("span", "index", String(i + 1).padStart(2, "0")), text);
    if (revealed && (options.pitch || options.graphs)) showPitch(button, name, entry, kana || word);
    button.onclick = () => jump(i);
    return button;
  }

  function scale() {
    return port.getBoundingClientRect().height / parseFloat(getComputedStyle(port).height) || 1;
  }

  // A short last entry needs room to scroll under the pinned header.
  function fitEnd() {
    if (nav.hidden || !panel?.isConnected || !port.clientHeight) return;
    const last = entries.at(-1);
    const slot = last?.querySelector(header);
    if (!slot) return;
    const tail = (last.getBoundingClientRect().bottom - slot.getBoundingClientRect().bottom) / scale();
    const padding = parseFloat(getComputedStyle(port).paddingBottom) || 0;
    const space = Math.max(0, Math.ceil(port.clientHeight - tail - padding + 1));
    const keepLast = selected === entries.length - 1 && space > (parseFloat(panel.style.marginBottom) || 0)
      && port.scrollHeight - port.clientHeight - port.scrollTop <= 2;
    panel.style.marginBottom = space ? space + "px" : "";
    if (keepLast) port.scrollTop = port.scrollHeight;
  }
  const resize = new ResizeObserver(fitEnd);

  function align(target) {
    fitEnd();
    const slot = target.querySelector(header);
    const edge = slot?.getBoundingClientRect().bottom ?? target.getBoundingClientRect().top;
    const top = target === entries[0] ? 0 : port.scrollTop + (edge - port.getBoundingClientRect().top) / scale();
    port.scrollTo({top: Math.ceil(top), behavior: "instant"});
  }

  function jump(index) {
    const target = entries[index];
    if (!target?.isConnected || popup.hidden) return;
    cancelAnimationFrame(correction);
    align(target);
    // The incoming reading can change the height of the pinned header.
    correction = requestAnimationFrame(() => {
      if (entries[index] === target && target.isConnected && !popup.hidden) align(target);
    });
  }

  list.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    const i = buttons.indexOf(event.target);
    if (i < 0) return;
    const to = {ArrowUp: i-1, ArrowLeft: i-1, ArrowDown: i+1, ArrowRight: i+1,
      Home: 0, End: buttons.length-1}[event.key];
    if (typeof to !== "number") return;
    event.preventDefault();
    const next = clamp(to, 0, buttons.length - 1);
    buttons[next].focus({preventScroll: true});
    jump(next);
  };
  list.onwheel = event => {
    if (!strip || event.ctrlKey || event.shiftKey || event.deltaX || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    event.preventDefault();
  };

  function refresh() {
    frame = 0;
    resize.disconnect();
    const focused = buttons.indexOf(document.activeElement);
    const previous = panel;
    popup = root?.querySelector(hd + 'popup[data-hoshidicts-depth="0"]') ||
      root?.querySelector(hd + "popup:not([data-hoshidicts-depth])");
    port = popup && !popup.hidden ? popup.querySelector(hd + "content-scroll") : null;
    panel = port?.querySelector(":scope > " + hd + "tab-panel");
    pinned = popup?.querySelector(hd + "primary-header");
    entries = panel ? [...panel.querySelectorAll(":scope > " + hd + "entry:not([hidden])")] : [];
    const more = panel?.querySelector(":scope > " + hd + "show-more");
    nav.hidden = !pinned || !entries.length || (entries.length < 2 && !more);
    if (previous && (previous !== panel || nav.hidden)) previous.style.marginBottom = "";
    selected = -1;
    buttons = nav.hidden ? [] : entries.map(entryButton);
    list.replaceChildren(...buttons);
    if (nav.hidden) {
      menu.hidePopover();
      dock.classList.remove("ejl-active");
      count.textContent = "";
      return;
    }
    if (more) {
      const expand = make("button", "item", more.textContent || "Show more");
      expand.onclick = () => more.click();
      list.append(expand);
    }
    nav.style.colorScheme = getComputedStyle(popup).colorScheme;
    layout();
    showCurrent();
    if (focused >= 0 && previous === panel) buttons[focused]?.focus({preventScroll: true});
    resize.observe(port);
    resize.observe(entries.at(-1));
    fitEnd();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  const changes = new MutationObserver(records => {
    for (const {target, attributeName} of records) {
      if (target === pinned && attributeName === "data-shown-result") {
        showCurrent();
      } else if (target === root || target === popup || target === port || target === panel ||
        (target.matches?.(hd + "expression," + hd + "pitch-metadata") && popup?.contains(target))) {
        schedule();
        break;
      }
    }
  });
  const palette = new MutationObserver(schedule);
  function connect() {
    const next = dock.querySelector("hachidori-host")?.shadowRoot;
    if (root !== next) {
      changes.disconnect();
      palette.disconnect();
      root = next;
      if (root) {
        changes.observe(root, {childList: true, subtree: true, attributes: true,
          attributeFilter: ["hidden", "data-shown-result", "data-definition-blur-state", "data-pitch-category"]});
        palette.observe(root.host, {attributeFilter: ["data-hoshidicts-pitch-colors", "data-hoshidicts-theme"]});
      }
    }
    schedule();
  }
  new MutationObserver(connect).observe(dock, {childList: true});
  window.addEventListener("hachidori-popup-shown", connect);
  window.addEventListener("hachidori-popup-hidden", schedule);
  connect();
})();
