(() => {
  "use strict";
  const labels = {
    en: {brand:"Stories", collection:"Collection", heading:"Story library", order:"Newest first", language:"Language", appearance:"Appearance", system:"System", light:"Light", dark:"Dark", skip:"Skip to story", top:"Back to top", locale:"en"},
    hi: {brand:"कहानियाँ", collection:"संग्रह", heading:"कहानी संग्रह", order:"नई कहानियाँ पहले", language:"भाषा", appearance:"रंग रूप", system:"सिस्टम", light:"उजला", dark:"गहरा", skip:"कहानी पर जाएँ", top:"ऊपर जाएँ", locale:"hi-IN"},
    te: {brand:"కథలు", collection:"సంకలనం", heading:"కథల సంకలనం", order:"కొత్త కథలు ముందు", language:"భాష", appearance:"రూపం", system:"సిస్టమ్", light:"వెలుగు", dark:"చీకటి", skip:"కథకు వెళ్లండి", top:"పైకి వెళ్లండి", locale:"te-IN"}
  };
  const el = id => document.getElementById(id);
  const readPref = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
  const savePref = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let lang = readPref("stories-language", "en");
  let theme = readPref("stories-theme", "system");
  if (!labels[lang]) lang = "en";
  if (!["system","light","dark"].includes(theme)) theme = "system";
  const ordered = [...STORIES].sort((a,b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
  const getSelected = () => ordered.find(s => s.id === location.hash.slice(1)) || ordered[0];
  let selected = getSelected();
  const dateLabel = date => {
    const value = new Date(date + "T12:00:00Z");
    return Number.isNaN(value.getTime()) ? date : new Intl.DateTimeFormat(labels[lang].locale, {year:"numeric", month:"long", day:"numeric", timeZone:"UTC"}).format(value);
  };
  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    el("theme").value = theme;
  }
  function render() {
    if (!selected) return;
    const t = labels[lang];
    document.documentElement.lang = lang;
    el("language").value = lang;
    const names = {brand:"brand", "footer-brand":"brand", "collection-label":"collection", "collection-title":"heading", "order-label":"order", "language-label":"language", "theme-label":"appearance", skip:"skip", "back-top":"top"};
    Object.entries(names).forEach(([id, key]) => { el(id).textContent = t[key]; });
    for (const option of el("theme").options) option.textContent = t[option.value];
    applyTheme();
    const list = el("story-list");
    list.replaceChildren();
    for (const story of ordered) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + story.id;
      if (story.id === selected.id) a.setAttribute("aria-current","true");
      const title = document.createElement("span");
      title.className = "story-name";
      title.textContent = story.titles[lang] || story.titles.en;
      const meta = document.createElement("span");
      meta.className = "story-meta";
      meta.textContent = dateLabel(story.published);
      a.append(title, meta);
      a.addEventListener("click", () => {
        if (selected.id === story.id) el("reader").scrollIntoView();
      });
      li.append(a);
      list.append(li);
    }
    const actualLang = selected.text[lang] ? lang : "en";
    el("reader").lang = actualLang;
    el("story-date").textContent = dateLabel(selected.published);
    el("story-title").textContent = selected.titles[actualLang] || selected.titles.en;
    document.title = el("story-title").textContent + " — " + t.brand;
    const body = el("story-body");
    body.replaceChildren();
    selected.text[actualLang].forEach((scene, i) => {
      if (i) {
        const divider = document.createElement("div");
        divider.className = "scene-break";
        divider.setAttribute("aria-hidden","true");
        divider.textContent = "✦";
        body.append(divider);
      }
      for (const paragraph of scene) {
        const p = document.createElement("p");
        p.textContent = paragraph;
        body.append(p);
      }
    });
  }
  el("language").addEventListener("change", event => {
    lang = event.target.value;
    savePref("stories-language", lang);
    render();
    el("language").focus();
  });
  el("theme").addEventListener("change", event => {
    theme = event.target.value;
    savePref("stories-theme", theme);
    applyTheme();
  });
  window.addEventListener("hashchange", () => {
    const next = getSelected();
    if (location.hash === "#top" || location.hash === "#reader") return;
    if (next && next.id !== selected.id) {
      selected = next;
      render();
      if (location.hash) el("reader").scrollIntoView();
    }
  });
  el("back-top").addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({top:0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  });
  render();
  if (ordered.some(s => s.id === location.hash.slice(1))) el("reader").scrollIntoView();
})();
