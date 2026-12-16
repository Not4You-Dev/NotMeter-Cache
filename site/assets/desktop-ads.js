(() => {
  "use strict";
  if (navigator.globalPrivacyControl === true || window.top !== window.self) return;
  if (document.querySelector(".desktop-ad-rail, .nm-inline-ad")) return;
  const content = document.querySelector(".app-shell, .optimization-shell, .guide-layout, .pm-page");
  if (!content) return;
  const desktop = matchMedia("(min-width: 1680px) and (hover: hover) and (pointer: fine)");
  const slots = [["left", "6964936897"], ["right", "7175233617"]];
  const labels = {
    ko: "광고", en: "Advertisement", "zh-TW": "廣告", "ja-JP": "広告",
    "de-DE": "Werbung", "fr-FR": "Publicité", "es-ES": "Publicidad",
    "pt-BR": "Publicidade", "ru-RU": "Реклама", th: "โฆษณา", vi: "Quảng cáo"
  };
  const minRailWidth = 160;
  const minGutter = minRailWidth + 16 + 8;
  const rails = [];
  const homepage = document.getElementById("homepage-redesign");
  const promo = document.getElementById("exitlag-promotion-template");
  let pending = false;
  let inline;
  const visible = () => !document.hidden && !document.prerendering &&
    !document.body.matches(".detail-open, .download-open") &&
    !document.documentElement.hasAttribute("data-nm-shell-pending");

  function makeUnit(slot) {
    const unit = document.createElement("ins");
    unit.className = "adsbygoogle";
    unit.dataset.adClient = "ca-pub-7318383767094918";
    unit.dataset.adSlot = slot;
    globalThis.NotMeterAdRoutes?.applyTo(unit);
    return unit;
  }

  function request(state) {
    if (state.requested || !visible() || state.rail.hidden ||
        getComputedStyle(state.rail).visibility !== "visible" ||
        state.unit.getBoundingClientRect().width < state.width) return;
    state.requested = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      state.rail.dataset.failed = "true";
    }
  }

  function prepareInline(ranking) {
    if (!homepage?.shadowRoot || content.matches(".guide-layout") || !window.IntersectionObserver) return;
    const anchor = ranking ? homepage.shadowRoot.querySelector(".nm-hero") :
      homepage.shadowRoot.querySelector(".nm-footer");
    if (!anchor || (!ranking && !document.body.matches(".class-top10-view, .class-performance-view, .artifact-view, .field-boss-view") &&
        !content.matches(".optimization-shell, .pm-page"))) return;
    const outlet = document.createElement("slot");
    outlet.name = "nm-inline-ad";
    if (ranking) anchor.after(outlet);
    else anchor.before(outlet);
    const rail = document.createElement("aside");
    rail.className = "nm-inline-ad";
    rail.slot = outlet.name;
    const caption = document.createElement("span");
    caption.className = "desktop-ad-caption";
    rail.append(caption);
    homepage.append(rail);
    inline = { rail, caption, outlet, near: false, requested: false };
    translate();
    layoutInline();
  }

  function layoutInline() {
    const state = inline;
    if (!state || state.requested || !visible()) return;
    const tabsHeight = homepage.shadowRoot.querySelector(".mtabs")?.offsetHeight || 0;
    if (tabsHeight !== state.tabsHeight) {
      state.observer?.disconnect();
      state.tabsHeight = tabsHeight;
      state.near = false;
      const observer = new IntersectionObserver(entries => {
        if (state.observer !== observer || inline !== state) return;
        const entry = entries[entries.length - 1];
        state.near = entry.isIntersecting && (!tabsHeight || entry.intersectionRatio >= 0.99);
        schedule();
      }, { rootMargin: tabsHeight ? `0px 0px -${tabsHeight + 24}px` : "0px 0px 120px", threshold: tabsHeight ? 0.99 : 0 });
      state.observer = observer;
      observer.observe(state.rail);
    }
    if (!state.near) return;
    const width = state.rail.clientWidth;
    if (width < 320 || !state.rail.offsetHeight || getComputedStyle(state.rail).visibility !== "visible") return;
    const unit = makeUnit("7994522501");
    state.unit = unit;
    state.width = 320;
    state.rail.append(unit);
    request(state);
    if (state.requested) state.observer.disconnect();
    else unit.remove();
  }

  function translate() {
    const label = labels[document.documentElement.lang] || labels.en;
    for (const { rail, caption } of inline ? [inline] : rails) {
      rail.setAttribute("aria-label", label);
      caption.textContent = label;
    }
  }

  function layout() {
    pending = false;
    if (inline?.requested) return;
    const home = homepage;
    if (home && !home.dataset.surfaceReady) return;
    const performance = document.querySelector("#class-performance-surface:not([hidden]) notmeter-performance");
    const frame = performance?.shadowRoot?.querySelector(".nm-wrap") ||
      (home && document.body.classList.contains("notmeter-homepage") ? home.shadowRoot?.querySelector(".nm-ranking") : null);
    if (inline && !desktop.matches) return layoutInline();
    const bounds = (frame || content).getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const style = frame ? getComputedStyle(frame) : null;
    const left = bounds.left + (style ? parseFloat(style.paddingLeft) : 0);
    const right = bounds.right - (style ? parseFloat(style.paddingRight) : 0);
    const viewport = document.documentElement.clientWidth;
    const allowLeft = (!promo || window.innerHeight >= 836) && !document.querySelector(".exitlag-dock.is-open");
    if (inline) {
      if (!visible() || Math.max(allowLeft ? left : 0, viewport - right) < minGutter) return layoutInline();
      inline.observer?.disconnect();
      inline.rail.remove();
      inline.outlet.remove();
      inline = null;
    }
    for (const [side, slot] of slots) {
      let state = rails.find(item => item.side === side);
      const gutter = Math.floor(side === "left" ? left : viewport - right);
      const gap = Math.min(24, gutter - minRailWidth - 8);
      const space = Math.max(minRailWidth, gutter - 48);
      const eligible = desktop.matches && gutter >= minGutter &&
        !(side === "left" && promo && window.innerHeight < 836);
      if (!state && eligible && visible() && (side === "right" || allowLeft)) {
        const rail = document.createElement("aside");
        rail.id = `desktop-ad-${side}`;
        rail.className = `desktop-ad-rail desktop-ad-rail--${side}`;
        rail.setAttribute("google-side-rail-overlap", "false");
        const caption = document.createElement("span");
        caption.className = "desktop-ad-caption";
        const unit = makeUnit(slot);
        const width = Math.min(300, Math.floor(space));
        rail.style.width = `${width}px`;
        unit.style.cssText = `display:block;width:${width}px;height:600px`;
        rail.append(caption, unit);
        document.body.append(rail);
        state = { side, rail, caption, unit, width, requested: false };
        rails.push(state);
        document.body.classList.add("desktop-ads-ready");
        translate();
      }
      if (!state) continue;
      state.rail.hidden = !eligible || space < state.width;
      state.rail.style.left = `${Math.round(side === "left" ? left - gap - state.width : right + gap)}px`;
      request(state);
    }
    if (!rails.length && visible() && viewport >= 352) {
      prepareInline(document.body.classList.contains("notmeter-homepage"));
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(layout);
  }

  const sizeObserver = new ResizeObserver(schedule);
  sizeObserver.observe(content);
  if (homepage) sizeObserver.observe(homepage);
  if (homepage) new MutationObserver(schedule).observe(homepage, { attributes: true, attributeFilter: ["data-surface-ready"] });
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["data-nm-shell-pending"] });
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.addEventListener("notmeter:surface", schedule);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule);
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("prerenderingchange", schedule);
  desktop.addEventListener("change", schedule);
  schedule();
})();
