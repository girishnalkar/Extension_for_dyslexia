const c = {
  settings: "rf.settings",
  onboarding: "rf.onboarding",
  timer: "rf.timer"
  // chrome.storage.session
}, s = {
  // UI/background -> content
  TTS_READ_PAGE: "rf:tts:readPage",
  TTS_READ_SELECTION: "rf:tts:readSelection",
  TTS_PAUSE: "rf:tts:pause",
  TTS_RESUME: "rf:tts:resume",
  TTS_STOP: "rf:tts:stop",
  TTS_STATUS: "rf:tts:status",
  TTS_SPEAK: "rf:tts:speak",
  // content -> background (chrome.tts)
  TTS_CANCEL: "rf:tts:cancel",
  TTS_EVENT: "rf:tts:event",
  // background -> content
  OPEN_READER: "rf:reader:open",
  CLOSE_READER: "rf:reader:close",
  OPEN_ASSISTANT: "rf:assistant:open",
  START_WORD_STEPPER: "rf:words:start",
  TOGGLE_RULER: "rf:ruler:toggle",
  TOGGLE_AUTOSCROLL: "rf:autoscroll:toggle",
  GET_SELECTION: "rf:selection:get",
  GET_PAGE_INFO: "rf:page:info",
  SHOW_TOAST: "rf:toast",
  DESCRIBE_IMAGE_IN_PAGE: "rf:image:describe",
  FONT_STEP: "rf:font:step",
  // content/UI -> background
  AI_REQUEST: "rf:ai:request",
  AI_IMAGE: "rf:ai:image",
  AI_HEALTH: "rf:ai:health",
  SET_ZOOM: "rf:zoom:set",
  TIMER_START: "rf:timer:start",
  TIMER_STOP: "rf:timer:stop",
  TIMER_GET: "rf:timer:get",
  OPEN_SIDE_PANEL: "rf:sidepanel:open",
  OPEN_OPTIONS: "rf:options:open",
  // background -> side panel
  SIDEPANEL_PAYLOAD: "rf:sidepanel:payload"
}, k = 1;
function m(e = {}) {
  return {
    mode: "lines",
    // 'line' | 'lines' | 'paragraph' | 'custom'
    lines: 2,
    // used in 'lines' mode
    height: 56,
    // px, used in 'custom' mode
    widthPct: 100,
    // width of the clear band, % of the viewport
    opacity: 0.55,
    // dimming of content outside the band
    dimColor: "#0b0d12",
    color: "#fde047",
    // band tint
    tintOpacity: 0.16,
    follow: "mouse",
    // 'mouse' | 'fixed'
    fixedPosition: 40,
    // % from top when follow = fixed
    guideLine: !0,
    // thin line under the band
    ...e
  };
}
function b(e = {}) {
  return {
    ruler: !0,
    rulerConfig: m(),
    dimSurroundings: !1,
    // dim everything outside the article
    paragraphIsolation: !1,
    // spotlight one paragraph at a time
    removeDistractions: !0,
    // master for the 3 below
    hideAds: !0,
    hideSidebars: !0,
    simplifiedView: !1,
    // hide header/nav/footer outside the article
    blockLinks: !1,
    highlightSentence: !0,
    autoScroll: !1,
    autoScrollSpeed: 30,
    // px per second
    timer: { focusMinutes: 25, breakMinutes: 5, sound: !1 },
    ...e
  };
}
const g = {
  version: k,
  enabled: !0,
  activeProfiles: [],
  profiles: {
    adhd: b(),
    add: b({
      ruler: !0,
      rulerConfig: m({ mode: "paragraph", opacity: 0.4, color: "#a5f3fc", tintOpacity: 0.12 }),
      hideSidebars: !1,
      highlightSentence: !1,
      dimSurroundings: !0,
      timer: { focusMinutes: 20, breakMinutes: 5, sound: !1 }
    }),
    dyslexia: {
      font: "opendyslexic",
      fontScale: 1.1,
      letterSpacing: 0.05,
      // em
      wordSpacing: 0.16,
      // em
      lineHeight: 1.8,
      paragraphSpacing: 1.6,
      // em
      leftAlign: !0,
      customColors: !1,
      textColor: "#1c1917",
      backgroundColor: "#fdf6e3",
      tint: "none",
      tintOpacity: 0.18,
      sentenceHighlight: !0,
      syllableHighlight: !1,
      paragraphIsolation: !1,
      simplifiedView: !1,
      wordStepWpm: 120
    },
    lowVision: {
      contrast: "off",
      // off | high | bw | yb | wn | custom
      customFg: "#ffffff",
      customBg: "#000000",
      customLink: "#ffd166",
      fontScale: 1.3,
      pageZoom: 1,
      magnifier: !1,
      magnifierScale: 2,
      largeCursor: !0,
      cursorSize: 48,
      highlightLinks: !0,
      underlineLinks: !0,
      boldText: !1,
      readingWidthEnabled: !1,
      readingWidth: 70,
      // characters
      lineHeight: 1.7,
      paragraphSpacing: 1.4,
      grayscale: !1,
      colorFilter: "none",
      colorFilterOpacity: 0.2,
      reduceMotion: !0,
      strongFocus: !0,
      imageDescriptions: !0
    },
    fatigue: {
      readingTheme: "sepia",
      // off | sepia | warm
      warmth: 0.15,
      // warm overlay strength 0..0.5
      brightness: 0.92,
      // 0.6..1
      font: "atkinson",
      fontScale: 1.05,
      lineHeight: 1.7,
      wordSpacing: 0.06,
      letterSpacing: 0.01,
      paragraphSpacing: 1.4,
      paragraphMode: !1,
      progress: !0,
      breakReminders: !0,
      breakInterval: 20
      // minutes
    },
    esl: {
      level: "intermediate",
      // beginner | intermediate | advanced
      simpleEnglish: !0,
      markVocabulary: !0,
      wordCards: !0,
      explanationLanguage: "en",
      translateTo: "es",
      speechRate: 0.85
    }
  },
  universal: {
    fontScale: 1,
    lineHeight: 0,
    // 0 = keep the page's value
    wordSpacing: 0,
    // em, 0 = keep
    letterSpacing: 0,
    pageTheme: "original",
    // original | light | dark | sepia
    ruler: !1,
    progress: !1,
    autoScroll: !1,
    autoScrollSpeed: 40
  },
  ruler: m(),
  speech: {
    voice: "",
    // voiceURI, '' = browser default
    rate: 1,
    pitch: 1,
    volume: 1,
    highlightSentence: !0,
    highlightWord: !0,
    autoScroll: !0,
    sentenceColor: "#fef08a",
    wordColor: "#93c5fd"
  },
  ai: {
    enabled: !0,
    consent: !1,
    // must be granted before any text leaves the browser
    backendUrl: "http://localhost:8787",
    showSelectionButton: !0,
    responseLength: "auto",
    // auto | short | detailed
    includePageTitle: !0,
    keepHistory: !0
    // keep this tab's conversation in memory only
  },
  appearance: {
    theme: "system",
    // system | light | dark | sepia
    accent: "#4f46e5",
    uiScale: 1,
    reduceMotion: !1
  },
  shortcuts: {
    inPage: !0
  },
  privacy: {
    allowSavingNotes: !0,
    excludedSites: []
    // hostnames where ReadEase stays off
  }
}, v = { completed: !1, skipped: !1, completedAt: null }, d = (e) => e !== null && typeof e == "object" && !Array.isArray(e);
function O(e, r) {
  if (!d(e)) return r === void 0 ? e : r;
  const t = { ...e };
  if (!d(r)) return t;
  for (const [n, a] of Object.entries(r))
    d(a) && d(e[n]) ? t[n] = O(e[n], a) : a !== void 0 && (t[n] = a);
  return t;
}
const E = () => chrome.storage.local;
function A(e) {
  if (!e || typeof e != "object") return structuredClone(g);
  const r = O(g, e);
  return r.activeProfiles = Array.isArray(e.activeProfiles) ? e.activeProfiles.filter((t) => t in g.profiles) : [], r.version = k, r;
}
async function f() {
  const e = await E().get(c.settings);
  return A(e[c.settings]);
}
async function _(e) {
  await E().set({ [c.settings]: A(e) });
}
async function N() {
  const e = await E().get(c.onboarding);
  return { ...v, ...e[c.onboarding] || {} };
}
function P(e) {
  const r = (t, n) => {
    n !== "local" || !t[c.settings] || e(A(t[c.settings].newValue));
  };
  return chrome.storage.onChanged.addListener(r), () => chrome.storage.onChanged.removeListener(r);
}
const L = 6e4;
chrome.runtime.onInstalled.addListener(async ({ reason: e }) => {
  if (await x(), e === "install") {
    const r = await N();
    !r.completed && !r.skipped && chrome.tabs.create({ url: chrome.runtime.getURL("src/onboarding/index.html") });
  }
  w(await f());
});
chrome.runtime.onStartup.addListener(async () => w(await f()));
async function x() {
  await chrome.contextMenus.removeAll();
  const e = [
    { id: "rf-ask", title: "Ask ReadEase about “%s”", contexts: ["selection"] },
    { id: "rf-simplify", title: "Simplify with ReadEase", contexts: ["selection"] },
    { id: "rf-read-selection", title: "Read aloud", contexts: ["selection"] },
    { id: "rf-read-here", title: "ReadEase: Read aloud from here", contexts: ["page"] },
    { id: "rf-reader", title: "ReadEase: Open reader view", contexts: ["page"] },
    { id: "rf-describe", title: "Describe image with ReadEase", contexts: ["image"] }
  ];
  for (const r of e) chrome.contextMenus.create(r);
}
chrome.contextMenus.onClicked.addListener(async (e, r) => {
  if (!r?.id) return;
  const t = (n) => chrome.tabs.sendMessage(r.id, n).catch(() => R("ReadEase cannot run on this page."));
  switch (e.menuItemId) {
    case "rf-ask":
      return t({ type: s.OPEN_ASSISTANT, text: e.selectionText });
    case "rf-simplify":
      return t({ type: s.OPEN_ASSISTANT, text: e.selectionText, action: "simplify" });
    case "rf-read-selection":
      return t({ type: s.TTS_READ_SELECTION, text: e.selectionText });
    case "rf-read-here":
      return t({ type: s.TTS_READ_SELECTION, fromHere: !0 });
    case "rf-reader":
      return t({ type: s.OPEN_READER });
    case "rf-describe":
      return t({ type: s.DESCRIBE_IMAGE_IN_PAGE, src: e.srcUrl });
  }
});
chrome.commands.onCommand.addListener(async (e, r) => {
  const t = await f();
  if (e === "toggle-readease")
    return t.enabled = !t.enabled, await _(t), T(`ReadEase ${t.enabled ? "on" : "off"}`);
  if (e === "toggle-ruler") {
    const a = ["adhd", "add"].find((o) => t.activeProfiles.includes(o));
    a ? t.profiles[a].ruler = !t.profiles[a].ruler : t.universal.ruler = !t.universal.ruler;
    const i = a ? t.profiles[a].ruler : t.universal.ruler;
    return await _(t), T(`Focus ruler ${i ? "on" : "off"}`);
  }
  const n = r?.id ?? (await y())?.id;
  n && (e === "read-aloud" && chrome.tabs.sendMessage(n, { type: "rf:tts:toggle" }).catch(() => {
  }), e === "open-assistant" && chrome.tabs.sendMessage(n, { type: s.OPEN_ASSISTANT }).catch(() => {
  }));
});
async function y() {
  const [e] = await chrome.tabs.query({ active: !0, lastFocusedWindow: !0 });
  return e;
}
async function T(e, r = "info") {
  const t = await y();
  if (!t?.id) return !1;
  try {
    return await chrome.tabs.sendMessage(t.id, { type: s.SHOW_TOAST, message: e, tone: r }), !0;
  } catch {
    return !1;
  }
}
function R(e, r = "ReadEase") {
  chrome.notifications.create({ type: "basic", iconUrl: chrome.runtime.getURL("icons/icon-128.png"), title: r, message: e, priority: 1 });
}
async function S() {
  return (await chrome.storage.session.get(c.timer))[c.timer] || null;
}
async function h(e) {
  e ? await chrome.storage.session.set({ [c.timer]: e }) : await chrome.storage.session.remove(c.timer);
}
async function C({ focusMinutes: e, breakMinutes: r }) {
  const t = Date.now() + e * 6e4;
  await h({ mode: "focus", endsAt: t, focusMinutes: e, breakMinutes: r }), await chrome.alarms.clear("rf-focus"), chrome.alarms.create("rf-focus", { when: t });
}
async function p(e) {
  await T(e) || R(e);
}
chrome.alarms.onAlarm.addListener(async (e) => {
  if (e.name === "rf-focus") {
    const r = await S();
    if (!r) return;
    if (r.mode === "focus") {
      const t = Date.now() + r.breakMinutes * 6e4;
      await h({ ...r, mode: "break", endsAt: t }), chrome.alarms.create("rf-focus", { when: t }), p(`Focus session done. Take a ${r.breakMinutes}-minute break: look away, stretch, drink water.`);
    } else
      await h(null), p("Break over. Ready for another focus session? Start it from the ReadEase popup.");
  }
  e.name === "rf-fatigue" && p("Time for a short eye break: look at something 20 feet away for 20 seconds.");
});
async function w(e) {
  const r = e.enabled && e.activeProfiles.includes("fatigue") && e.profiles.fatigue.breakReminders, t = await chrome.alarms.get("rf-fatigue"), n = Math.max(1, e.profiles.fatigue.breakInterval);
  r ? (!t || t.periodInMinutes !== n) && chrome.alarms.create("rf-fatigue", { delayInMinutes: n, periodInMinutes: n }) : t && chrome.alarms.clear("rf-fatigue");
}
P((e) => w(e));
function M(e, r) {
  return e?.name === "AbortError" ? "The AI service took too long to answer. Please try again." : e instanceof TypeError ? `Cannot reach the ReadEase AI server at ${r}. Start it (npm run server) or change the address in Settings → AI Assistant.` : e?.message || "Unexpected error";
}
async function I(e, r) {
  const t = await f();
  if (!t.ai.enabled) return { ok: !1, error: "The AI assistant is turned off in settings." };
  if (!t.ai.consent) return { ok: !1, error: "Please allow ReadEase to send the selected text to the AI service first." };
  const n = t.ai.backendUrl.replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(n)) return { ok: !1, error: "The AI server address in settings is not a valid http(s) URL." };
  if (/^http:\/\//i.test(n) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(n))
    return { ok: !1, error: "For your privacy, remote AI servers must use https://." };
  const a = new AbortController(), i = setTimeout(() => a.abort(), L);
  try {
    const o = await fetch(n + e, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-ReadEase-Version": chrome.runtime.getManifest().version },
      body: JSON.stringify(r),
      signal: a.signal,
      credentials: "omit",
      cache: "no-store"
    }), u = await o.json().catch(() => ({}));
    return o.ok ? { ok: !0, content: u.content || "", data: u.data ?? null } : { ok: !1, error: u.error || `AI server error (${o.status})` };
  } catch (o) {
    return { ok: !1, error: M(o, n) };
  } finally {
    clearTimeout(i);
  }
}
function D(e = {}) {
  const r = (t, n) => typeof t == "string" ? t.slice(0, n) : void 0;
  return {
    action: r(e.action, 32),
    text: r(e.text, 8e3),
    question: r(e.question, 1e3),
    history: Array.isArray(e.history) ? e.history.slice(-8).map((t) => ({ role: t.role === "assistant" ? "assistant" : "user", content: String(t.content).slice(0, 6e3) })) : [],
    profiles: Array.isArray(e.profiles) ? e.profiles.slice(0, 6) : [],
    options: e.options || {},
    pageTitle: r(e.pageTitle, 200)
  };
}
const U = /* @__PURE__ */ new Set([s.TTS_SPEAK, s.TTS_CANCEL, s.AI_REQUEST, s.AI_IMAGE, s.AI_HEALTH, s.SET_ZOOM, s.TIMER_START, s.TIMER_STOP, s.TIMER_GET, s.OPEN_SIDE_PANEL, s.OPEN_OPTIONS]);
chrome.runtime.onMessage.addListener((e, r, t) => U.has(e?.type) ? ((async () => {
  switch (e?.type) {
    case s.AI_REQUEST:
      return I("/v1/assist", D(e.request));
    case s.AI_IMAGE: {
      const a = e.request || {};
      return /^https?:\/\//i.test(a.imageUrl || "") ? I("/v1/describe-image", { imageUrl: String(a.imageUrl).slice(0, 2e3), alt: String(a.alt || "").slice(0, 300), profiles: a.profiles || [], pageTitle: a.pageTitle }) : { ok: !1, error: "Only public web images can be described." };
    }
    case s.AI_HEALTH: {
      const a = await f();
      try {
        const i = await fetch(a.ai.backendUrl.replace(/\/+$/, "") + "/health", { cache: "no-store" }), o = await i.json();
        return { ok: i.ok, ...o };
      } catch (i) {
        return { ok: !1, error: M(i, a.ai.backendUrl) };
      }
    }
    case s.SET_ZOOM: {
      const a = r.tab?.id;
      if (!a) return { ok: !1 };
      try {
        return await chrome.tabs.setZoomSettings(a, { scope: "per-tab" }), await chrome.tabs.setZoom(a, Math.min(3, Math.max(0.5, Number(e.zoom) || 1))), { ok: !0 };
      } catch (i) {
        return { ok: !1, error: i.message };
      }
    }
    case s.TTS_SPEAK: {
      const a = r.tab?.id;
      if (!a) return { ok: !1, error: "No tab" };
      const i = await chrome.tts.getVoices();
      if (!i.length) return { ok: !1, error: "No speech voices are installed on this device." };
      const o = i.some((l) => l.voiceName === e.voice) ? e.voice : void 0, u = (l) => chrome.tabs.sendMessage(a, { type: s.TTS_EVENT, id: e.id, event: l.type, charIndex: l.charIndex, length: l.length, error: l.errorMessage }).catch(() => {
      });
      return chrome.tts.speak(String(e.text).slice(0, 4e3), {
        voiceName: o,
        lang: o ? void 0 : e.lang,
        rate: Math.min(10, Math.max(0.1, Number(e.rate) || 1)),
        pitch: Math.min(2, Math.max(0, Number(e.pitch) || 1)),
        volume: Math.min(1, Math.max(0, Number(e.volume ?? 1))),
        enqueue: !1,
        onEvent: u
      }), { ok: !0 };
    }
    case s.TTS_CANCEL:
      return chrome.tts.stop(), { ok: !0 };
    case s.TIMER_START:
      return await C(e), { ok: !0, timer: await S() };
    case s.TIMER_STOP:
      return await chrome.alarms.clear("rf-focus"), await h(null), { ok: !0 };
    case s.TIMER_GET:
      return { ok: !0, timer: await S() };
    case s.OPEN_SIDE_PANEL: {
      await chrome.storage.session.set({ "rf.sidepanel": { ...e.payload || {}, at: Date.now() } });
      const a = r.tab?.windowId ?? (await y())?.windowId;
      try {
        return await chrome.sidePanel.open({ windowId: a }), { ok: !0 };
      } catch (i) {
        return r.tab?.id && chrome.tabs.sendMessage(r.tab.id, { type: s.SHOW_TOAST, message: "Open the side panel from the ReadEase toolbar popup.", tone: "warn" }).catch(() => {
        }), { ok: !1, error: i.message };
      }
    }
    case s.OPEN_OPTIONS:
      return chrome.runtime.openOptionsPage(), { ok: !0 };
    default:
      return;
  }
})().then(t, (a) => t({ ok: !1, error: a?.message || String(a) })), !0) : !1);
chrome.storage.session.setAccessLevel?.({ accessLevel: "TRUSTED_CONTEXTS" });
