// Shared by the two hosted sites, their account pages and the console.
// The Google tag runs in a separate, stationary document. Its automatic
// history, form and outbound-link listeners never see our app's DOM events.
(() => {
  const id = {
    "https://oryh.ai": "G-FG86PCJ159",
    "https://docs.oryh.ai": "G-FG86PCJ159",
    "https://oryh.cn": "G-03KKP7ZXW8",
  }[location.origin];
  const script = document.currentScript;
  if (!id || (script.dataset.stream && script.dataset.stream !== id) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === "1" ||
      window["ga-disable-" + id] || window.top !== window.self) return;

  const docs = location.origin === "https://docs.oryh.ai";
  const publicPages = new Set([
    "/", "/platform", "/use-cases", "/demos", "/try", "/what-is-ai-native-erp",
    "/ai-agent-quotation-workflow", "/ai-agent-timesheet-approval", "/enterprise",
    "/security", "/security/contact", "/why-oryh", "/docs", "/enterprise-pilot",
    "/pilot", "/privacy", "/terms",
  ]);
  const accountPages = new Set([
    "/web/register", "/web/verify-email", "/web/login", "/web/connect",
    "/web/device", "/web/device/approve", "/web/device/deny", "/oauth/authorize",
    "/console/login",
  ]);
  const allowed = path => publicPages.has(path) || accountPages.has(path);
  function referrer() {
    if (!document.referrer) return "";
    const url = new URL(document.referrer);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.origin + (url.origin === location.origin && allowed(url.pathname) ? url.pathname : "/");
  }

  let page = "";
  let previous = referrer();
  let frame;
  let send;
  const queue = [];
  function track(name, fields = {}, path = page) {
    if (!allowed(path) && path !== "/console/") return;
    const context = {
      page_location: location.origin + path, page_referrer: previous,
      page_title: publicPages.has(path) && location.pathname === path ? document.title : "ORYH " + path,
    };
    if (send) {
      if (name === "page_view") send("set", context);
      return send("event", name, { ...context, ...fields });
    }
    queue.push(["event", name, { ...context, ...fields }]);
    if (frame) return;
    frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-100px;top:0;width:1px;height:1px;border:0;pointer-events:none";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.title = "Analytics";
    frame.referrerPolicy = "no-referrer";
    frame.src = docs ? "/assets/analytics-v1.html" : "/brand/analytics-v1.html";
    frame.onload = () => {
      const target = frame.contentWindow;
      if (target.location.pathname !== frame.getAttribute("src")) return;
      target.dataLayer = [];
      send = function () { target.dataLayer.push(arguments); };
      send("js", new Date());
      send("config", id, {
        ...context, send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      for (const args of queue.splice(0)) {
        if (args[1] === "page_view") send("set", args[2]);
        send(...args);
      }
      const tag = target.document.createElement("script");
      tag.referrerPolicy = "no-referrer";
      tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      target.document.head.append(tag);
    };
    document.body.append(frame);
  }

  if (docs) {
    // MkDocs serves complete documents with generated canonical URLs. Do not
    // send search terms, missing pages, or the URL of redirect stubs.
    const link = document.querySelector('link[rel="canonical"]');
    if (!link) return;
    const canonical = new URL(link.href);
    if (canonical.origin !== location.origin || canonical.pathname !== location.pathname) return;
    publicPages.add(canonical.pathname);
    track("page_view", {}, canonical.pathname);
    return;
  }

  function view() {
    const path = location.pathname;
    if (path === page) return;
    if (page && allowed(page)) previous = location.origin + page;
    page = path;
    if (allowed(path)) {
      track("page_view");
      if (path === "/web/connect") track("agent_connect_start", { method: "guide" });
    }
  }
  // Carry a same-tab click through the navigation. Unloading an iframe
  // immediately after a click can drop its batched request.
  const intentKey = "oryh.navigation";
  function navigation(event, link, name) {
    if (!allowed(page)) return;
    if (!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
        !event.altKey && (!link.target || link.target === "_self")) {
      try {
        sessionStorage.setItem(intentKey, JSON.stringify([page, link.pathname, Date.now()]));
        return;
      } catch { /* Send directly if browser storage is unavailable. */ }
    }
    track(name);
  }
  function receiveNavigation() {
    try {
      const value = sessionStorage.getItem(intentKey);
      if (!value) return;
      sessionStorage.removeItem(intentKey);
      const [from, to, time] = JSON.parse(value);
      if (to !== location.pathname || !allowed(from) || Math.abs(Date.now() - time) > 60000) return;
      const name = to === "/web/register" ? "signup_click" : "login_click";
      if (["/web/register", "/console/login", "/web/login"].includes(to)) track(name, {}, from);
    } catch { /* The navigation itself is independent of analytics. */ }
  }
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.origin !== location.origin) return;
    if (link.pathname === "/web/register") navigation(event, link, "signup_click");
    if (link.pathname === "/console/login" || link.pathname === "/web/login") navigation(event, link, "login_click");
    if (link.pathname === "/api/v1/connect-skill") {
      track("agent_connect_start", { method: "download" }, allowed(page) ? page : "/console/");
    }
  }, true);

  const playback = new WeakMap();
  function videoEvent({ type, target: video }) {
    if (!(video instanceof HTMLVideoElement)) return;
    const video_title = video.dataset.video;
    if (!["shipping", "quotation", "timesheet"].includes(video_title)) return;
    const progress = playback.get(video);
    if (type === "playing" && progress === undefined) {
      playback.set(video, 0);
      track("video_start", { video_title });
    } else if (progress !== undefined && type === "ended") {
      playback.delete(video);
      track("video_complete", { video_title, video_percent: 100 });
    } else if (progress !== undefined && type === "timeupdate" && !video.seeking && video.duration > 0) {
      const percent = video.currentTime / video.duration * 100;
      for (const threshold of [25, 50, 75]) {
        if (progress < threshold && percent >= threshold) {
          playback.set(video, threshold);
          track("video_progress", { video_title, video_percent: threshold });
        }
      }
    }
  }
  for (const type of ["playing", "timeupdate", "ended"]) document.addEventListener(type, videoEvent, true);

  // A device or OAuth exchange and an agent's first write can finish outside
  // this tab. Read only opaque receipts for the signed-in user. Never forward
  // a receipt, session ID, user, document, URL parameter or form value.
  let timer;
  let watching = false;
  let generation = 0;
  let attempts = 0;
  async function checkActivation() {
    clearTimeout(timer);
    if (!watching || document.hidden) return;
    const current = ++generation;
    try {
      const response = await fetch("/web/activation", {
        cache: "no-store", referrerPolicy: "no-referrer", redirect: "error",
      });
      if (!response.ok) return;
      const receipts = await response.json();
      if (!watching || current !== generation) return;
      for (const event of ["agent_connected", "first_business_action", "sign_up"]) {
        const receipt = receipts[event];
        if (!/^[a-f0-9]{32}$/.test(receipt || "")) continue;
        const key = "oryh.metric." + receipt;
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, String(Date.now()));
          track(event, event === "sign_up" ? { method: "email" } : {}, "/console/");
        }
      }
      if (receipts.agent_connected && receipts.first_business_action) return;
    } catch { /* Private browsing, an older API or a blocked request is fine. */ }
    if (watching && current === generation && attempts < 5) timer = setTimeout(checkActivation, [3000, 8000, 20000, 60000, 120000][attempts++]);
  }
  function watch() {
    if (watching) return;
    watching = true;
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("oryh.metric.") && Date.now() - Number(localStorage.getItem(key)) > 8 * 86400000) {
          localStorage.removeItem(key);
        }
      }
    } catch { /* Storage can be disabled. */ }
    attempts = 0;
    checkActivation();
  }
  document.addEventListener("visibilitychange", checkActivation);
  function signal(action) {
    switch (action) {
      case "view": view(); break;
      case "session": watch(); break;
      case "signed_out": watching = false; clearTimeout(timer); break;
      case "login": track("login", { method: "password" }, "/console/login"); break;
      case "single": case "split": track("shipping_rule_switch", { rule: action }); break;
      case "generate_lead": case "demo_draft_created": case "demo_email_open": case "demo_draft_copy":
        track(action); break;
    }
  }
  window.oryhMetric = signal;
  receiveNavigation();
  view();
  if (document.cookie.split("; ").includes("__Host-oryh_login=1")) {
    document.cookie = "__Host-oryh_login=; Path=/; Max-Age=0; Secure; SameSite=Lax";
    track("login", { method: "password" }, "/web/login");
  }
  switch (script.dataset.result) {
    case "submitted": track("registration_submitted"); break;
    case "pending": track("registration_pending"); break;
    case "registered": track("sign_up", { method: "email" }); break;
    case "device": case "oauth": track("agent_connect_start", { method: script.dataset.result }); break;
    case "approved": track("agent_authorized"); break;
  }
  if (script.dataset.session) watch();
  for (const action of window.oryhPending || []) signal(action);
})();
