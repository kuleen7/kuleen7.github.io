/* Portfolio renderer. Content comes from window.PORTFOLIO (content.js, built from portfolio-content.json).
   Everything is built with DOM APIs / textContent - no innerHTML - so content can never inject markup. */
(function () {
  "use strict";
  var D = window.PORTFOLIO;
  if (!D) { return; }
  var P = D.person;
  var $ = function (id) { return document.getElementById(id); };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function el(tag, cls, text, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  /* Join items as inline spans; CSS draws the "/" separators. */
  function inlineList(parent, items) {
    items.forEach(function (t, i) {
      if (i) parent.appendChild(document.createTextNode(" ")); // real break opportunity between items
      parent.appendChild(el("span", null, t));
    });
  }

  /* Highlight metrics inside a sentence: ~35%, 17%, 39.97GB, 15+, 60-test */
  var NUM_RE = /(~?\d[\d,.]*\s?(?:%|x|GB|\+)|\b\d+-test\b)/g;
  function richText(parent, text) {
    text.split(NUM_RE).forEach(function (part, i) {
      if (!part) return;
      if (i % 2 === 1) parent.appendChild(el("span", "num", part));
      else parent.appendChild(document.createTextNode(part));
    });
  }

  /* ---------- Header + hero ---------- */
  document.title = P.name + " — Software Engineer";
  $("navName").textContent = P.name;
  setHref("navName", "#top");
  var tag = $("metaTag");
  tag.appendChild(el("span", null, P.name, { style: "color:var(--ink);display:block" }));
  tag.appendChild(document.createTextNode(P.tagline));
  $("metaLoc").textContent = P.location;
  $("statusText").textContent = D.contactCTA.replace(/\.$/, "");

  var title = $("heroTitle"), hl = P.heroHeadline, em = P.heroEmphasis, at = em ? hl.indexOf(em) : -1;
  if (at > -1) {
    title.appendChild(document.createTextNode(hl.slice(0, at)));
    title.appendChild(el("em", null, em));
    title.appendChild(document.createTextNode(hl.slice(at + em.length)));
  } else { title.textContent = hl; }
  $("heroSub").textContent = P.heroSubhead;

  function setHref(id, href) { $(id).setAttribute("href", href); }
  setHref("heroMail", "mailto:" + P.email);
  setHref("heroGithub", P.github);
  setHref("githubBtn", P.github);
  setHref("linkedinBtn", P.linkedin);
  setHref("mailBtn", "mailto:" + P.email);
  $("mailBtn").textContent = P.email;
  $("ctaText").textContent = D.contactCTA;
  $("ctaNote").textContent = D.contactNote || "";
  $("footText").textContent = "© " + new Date().getFullYear() + " " + P.name + " · Plain HTML, CSS and JavaScript.";

  /* ---------- Results ---------- */
  D.stats.forEach(function (s) {
    var m = /^(~?)([\d.]+)(.*)$/.exec(s.value);
    var card = el("div", "stat");
    var v = el("div", "stat__v", s.value);
    if (m) { v.dataset.pre = m[1]; v.dataset.to = m[2]; v.dataset.suf = m[3]; }
    card.appendChild(v);
    card.appendChild(el("p", "stat__l", s.label));
    $("stats").appendChild(card);
  });

  /* ---------- About ---------- */
  P.about.forEach(function (t) { $("aboutText").appendChild(el("p", null, t)); });

  /* ---------- Experience ---------- */
  D.experience.forEach(function (j) {
    var li = el("li", "job");
    var when = el("div", "job__when mono");
    when.appendChild(el("span", null, j.period));
    when.appendChild(el("span", null, j.location));
    li.appendChild(when);
    var body = el("div");
    var h = el("h3", "job__role", j.role);
    h.appendChild(el("span", "job__co", j.company));
    body.appendChild(h);
    var ul = el("ul");
    j.bullets.forEach(function (b) { var bi = el("li"); richText(bi, b); ul.appendChild(bi); });
    body.appendChild(ul);
    li.appendChild(body);
    $("timeline").appendChild(li);
  });

  /* ---------- Work index ---------- */
  var grid = $("projectGrid"), filters = $("filters");
  D.projects.forEach(function (p, i) {
    var bits = p.title.split(" - ");
    var a = el("a", "row", null, { href: p.link, target: "_blank", rel: "noopener noreferrer", "aria-label": bits[0] + ", " + (p.linkLabel || "view") });
    a.dataset.cat = p.category;
    a.appendChild(el("span", "row__n mono", String(i + 1).padStart(2, "0")));
    var head = el("div", "row__head");
    var h = el("h3", "row__title", bits[0]);
    if (bits[1]) h.appendChild(el("span", "row__sub", bits.slice(1).join(" - ")));
    head.appendChild(h);
    head.appendChild(el("p", "row__period mono", p.period));
    a.appendChild(head);
    var body = el("div", "row__body");
    body.appendChild(el("p", "row__desc", p.description));
    var stack = el("p", "row__stack mono");
    inlineList(stack, p.tags);
    body.appendChild(stack);
    a.appendChild(body);
    a.appendChild(el("span", "row__go", "↗", { "aria-hidden": "true" }));
    grid.appendChild(a);
  });

  D.projectCategories.forEach(function (c, i) {
    var count = c.id === "all" ? D.projects.length : D.projects.filter(function (p) { return p.category === c.id; }).length;
    var b = el("button", null, c.label, { type: "button", role: "tab", "aria-selected": i === 0 ? "true" : "false" });
    b.appendChild(el("sup", null, String(count)));
    b.addEventListener("click", function () {
      each(filters.children, function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      each(grid.children, function (r) { r.classList.toggle("is-hidden", !(c.id === "all" || r.dataset.cat === c.id)); });
    });
    filters.appendChild(b);
  });

  /* ---------- Skills ---------- */
  D.skills.forEach(function (g) {
    var row = el("div");
    row.appendChild(el("dt", "mono", g.name));
    var dd = el("dd"); inlineList(dd, g.items);
    row.appendChild(dd);
    $("skillGrid").appendChild(row);
  });

  /* ---------- Education + leadership ---------- */
  var E = D.education, ec = $("eduCard");
  ec.appendChild(el("h3", "edu__deg", E.degree));
  ec.appendChild(el("p", "edu__school", E.school));
  ec.appendChild(el("p", "edu__per mono", E.period));
  ec.appendChild(el("p", "edu__label mono", "Coursework"));
  var courses = el("p", "edu__courses"); inlineList(courses, E.coursework);
  ec.appendChild(courses);
  D.leadership.forEach(function (l) {
    var li = el("li");
    li.appendChild(el("p", "lead__t", l.title));
    li.appendChild(el("p", "lead__d", l.detail));
    $("leadGrid").appendChild(li);
  });

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  function syncThemeUi() {
    var t = root.getAttribute("data-theme");
    $("themeLabel").textContent = t === "dark" ? "Light" : "Dark";
    each(document.querySelectorAll('meta[name="theme-color"]'), function (m) { m.setAttribute("content", t === "dark" ? "#11100d" : "#f2eee4"); });
  }
  syncThemeUi();
  $("themeBtn").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    syncThemeUi();
  });

  /* ---------- Mobile menu ---------- */
  var burger = $("burger"), links = $("navLinks");
  function setMenu(open) { links.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); burger.textContent = open ? "Close" : "Menu"; }
  burger.addEventListener("click", function () { setMenu(!links.classList.contains("open")); });
  links.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- Bar border + active link ---------- */
  var bar = $("bar"), ticking = false;
  function onScroll() { bar.classList.toggle("is-stuck", window.scrollY > 8); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var anchors = Array.prototype.slice.call(links.querySelectorAll("a"));
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      anchors.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  ["about", "experience", "work", "skills", "education", "contact"].forEach(function (id) { spy.observe($(id)); });

  /* ---------- Scroll reveal (one entrance per container) + count-up ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countUp(node) {
    var to = parseFloat(node.dataset.to), pre = node.dataset.pre, suf = node.dataset.suf;
    if (isNaN(to) || reduceMotion) return;
    var dec = (node.dataset.to.split(".")[1] || "").length, t0 = null, dur = 1000;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
      node.textContent = pre + (to * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
  each(document.querySelectorAll(".reveal"), function (n) { io.observe(n); });

  var statsIo = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    each($("stats").querySelectorAll(".stat__v"), countUp);
    statsIo.disconnect();
  }, { threshold: 0.3 });
  statsIo.observe($("stats"));

  /* ---------- Copy email ---------- */
  var toastT;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }
  $("copyBtn").addEventListener("click", function () {
    function fallback() {
      var ta = el("textarea", null, P.email, { readonly: "", style: "position:fixed;opacity:0;font-size:16px" });
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? "Copied" : "Copy failed: " + P.email);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(P.email).then(function () { toast("Copied"); }, fallback);
    } else { fallback(); }
  });

  /* ---------- Arena, in miniature ----------
     Three replicas pull two-player matches from one shared queue.
     Atomic mode: pop both tickets in one step (what the Lua script guarantees).
     Naive mode: read the front two, then delete them a moment later (a race: two replicas
     can read the same tickets, so a player gets matched twice). */
  (function () {
    var root = $("sim"); if (!root) return;
    var qEl = $("simQueue"), repsEl = $("simReps"), logEl = $("simLog");
    var badBox = root.querySelector(".sim__bad");
    var mode = "atomic", nextId = 1, queue = [], matched = 0, dupes = 0, timers = [], running = false, inView = false;

    var reps = ["A", "B", "C"].map(function (n) {
      var box = el("div", "rep"), s = el("span", null, "idle");
      box.appendChild(el("b", null, "Replica " + n));
      box.appendChild(s);
      repsEl.appendChild(box);
      return { name: n, box: box, status: s, busy: false };
    });

    function later(fn, ms) {
      var id = setTimeout(function () { var i = timers.indexOf(id); if (i > -1) timers.splice(i, 1); fn(); }, ms);
      timers.push(id);
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function say(rep, text) { rep.status.textContent = text; }
    function paint() {
      $("simQN").textContent = String(queue.length);
      $("simM").textContent = String(matched);
      $("simD").textContent = String(dupes);
      badBox.classList.toggle("is-on", dupes > 0);
    }

    function addPlayer() {
      if (queue.length >= 16) return;
      var t = { id: nextId++, alive: true, el: null };
      t.el = el("span", "chip", "#" + t.id);
      queue.push(t); qEl.appendChild(t.el); paint();
    }
    function drop(t) {
      var i = queue.indexOf(t); if (i > -1) queue.splice(i, 1);
      t.alive = false;
      if (t.el.parentNode) t.el.parentNode.removeChild(t.el);
    }
    function logMatch(rep, a, b, dup, who) {
      var li = el("li", dup ? "bad" : null, rep.name + "  #" + a.id + " + #" + b.id + (dup ? "  (#" + who.id + " already matched)" : ""));
      logEl.insertBefore(li, logEl.firstChild);
      while (logEl.children.length > 6) logEl.removeChild(logEl.lastChild);
      matched++; if (dup) dupes++;
      paint();
    }

    function attempt(rep) {
      if (!running || rep.busy) return;
      if (queue.length < 2) { say(rep, "queue empty"); return; }
      var a = queue[0], b = queue[1];
      if (mode === "atomic") {
        drop(a); drop(b);
        say(rep, "popped #" + a.id + " #" + b.id);
        logMatch(rep, a, b, false);
        return;
      }
      rep.busy = true; rep.box.classList.add("is-busy");
      a.el.classList.add("is-held"); b.el.classList.add("is-held");
      say(rep, "read #" + a.id + " #" + b.id + " …");
      later(function () {
        var already = !a.alive ? a : (!b.alive ? b : null);
        if (a.alive) drop(a);
        if (b.alive) drop(b);
        rep.busy = false; rep.box.classList.remove("is-busy");
        say(rep, already ? "deleted #" + a.id + " #" + b.id + " (late)" : "deleted #" + a.id + " #" + b.id);
        logMatch(rep, a, b, !!already, already);
      }, rnd(520, 840));
    }

    function loop(rep, first) { later(function () { attempt(rep); loop(rep, 0); }, first || rnd(800, 1700)); }
    function spawnLoop() { later(function () { if (queue.length < 10) addPlayer(); spawnLoop(); }, rnd(520, 1050)); }

    function start() {
      if (running) return;
      running = true;
      if (!queue.length) { addPlayer(); addPlayer(); addPlayer(); addPlayer(); }
      reps.forEach(function (r, i) { loop(r, 500 + i * 260); });
      spawnLoop();
    }
    function stop() {
      running = false;
      timers.forEach(clearTimeout); timers = [];
      reps.forEach(function (r) { r.busy = false; r.box.classList.remove("is-busy"); say(r, "idle"); });
      each(qEl.children, function (c) { c.classList.remove("is-held"); });
    }
    function reset() {
      var was = running; stop();
      queue = []; qEl.textContent = ""; logEl.textContent = ""; matched = 0; dupes = 0; paint();
      if (was) start();
    }

    each(root.querySelectorAll(".seg__b"), function (b) {
      b.addEventListener("click", function () {
        if (mode === b.dataset.mode) return;
        mode = b.dataset.mode;
        each(root.querySelectorAll(".seg__b"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        reset();
      });
    });
    $("simAdd").addEventListener("click", addPlayer);
    $("simBurst").addEventListener("click", function () { for (var i = 0; i < 6; i++) addPlayer(); });

    // Only simulate while visible: no work in the background.
    new IntersectionObserver(function (en) {
      inView = en[0].isIntersecting;
      if (inView && !document.hidden) start(); else stop();
    }, { threshold: 0.15 }).observe(root);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (inView) start(); });
    paint();
  })();
})();
