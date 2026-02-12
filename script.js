(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // --- Year
  $("#year").textContent = new Date().getFullYear();

  // --- Mobile nav
  const burger = $("#burger");
  const navList = $("#navList");

  const setBurgerState = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    navList.classList.toggle("is-open", open);
  };

  burger?.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    setBurgerState(open);
  });

  // close menu on link click
  $$("#navList a").forEach(a => {
    a.addEventListener("click", () => setBurgerState(false));
  });

  // --- Theme
  const themeBtn = $("#themeBtn");
  const themeIcon = themeBtn?.querySelector(".chip__icon");

  const storedTheme = localStorage.getItem("theme");
  if (storedTheme) document.documentElement.setAttribute("data-theme", storedTheme);

  const applyThemeIcon = () => {
    const t = document.documentElement.getAttribute("data-theme");
    if (!themeIcon) return;
    themeIcon.textContent = t === "dark" ? "🌙" : "☀";
  };
  applyThemeIcon();

  themeBtn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "" : "dark";
    if (next) document.documentElement.setAttribute("data-theme", next);
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("theme", next);
    applyThemeIcon();
    toast(next === "dark" ? "🌙 Dark mode!" : "☀ Light mode!");
  });

  // --- Animated counters
  const counters = $$("[data-count]");
  const animateCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const start = 0;
    const duration = 900;
    const t0 = performance.now();

    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // --- Skill fill on view
  const skills = $$(".skill");
  const fillSkill = (skillEl) => {
    const val = Number(skillEl.dataset.skill || 0);
    const fill = $(".skill__fill", skillEl);
    if (fill) fill.style.width = `${val}%`;
  };

  // --- Intersection Observer
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;

      if (el.matches(".skill")) fillSkill(el);
      if (el.matches("[data-count]")) animateCounter(el);

      io.unobserve(el);
    });
  }, { threshold: 0.35 });

  skills.forEach(s => io.observe(s));
  counters.forEach(c => io.observe(c));

  // --- Projects filter
  const pills = $$(".pill");
  const cards = $$(".pcard");

  const setActivePill = (pill) => {
    pills.forEach(p => p.classList.remove("is-active"));
    pill.classList.add("is-active");
  };

  const filterCards = (type) => {
    cards.forEach(c => {
      const ok = type === "all" || c.dataset.type === type;
      c.style.display = ok ? "" : "none";
    });
  };

  pills.forEach(p => {
    p.addEventListener("click", () => {
      setActivePill(p);
      filterCards(p.dataset.filter);
    });
  });

  // --- ToTop button
  const toTop = $("#toTop");
  const onScroll = () => {
    const show = window.scrollY > 600;
    toTop?.classList.toggle("is-show", show);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // --- Copy email
  const copyEmail = $("#copyEmail");
  const emailText = $("#emailText");
  copyEmail?.addEventListener("click", async () => {
    const t = emailText?.textContent?.trim() || "";
    try {
      await navigator.clipboard.writeText(t);
      toast("✅ E-posta kopyalandı!");
    } catch {
      toast("⚠ Kopyalama başarısız (tarayıcı izin vermedi).");
    }
  });

  // --- Contact form demo
  const form = $("#contactForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    toast(`🕊 Gönderildi (demo)! Teşekkürler, ${name || "dostum"} 🙂`);
    form.reset();
  });

  // --- Buttons
  $("#downloadBtn")?.addEventListener("click", () => {
    toast("📄 PDF demo: İstersen gerçek PDF indirme ekleyebilirim (şimdilik demo).");
  });

  // --- Mini note rotator
  const notes = [
    "🗯 “Ping attım, cevap verdi… şimdi sırada root cause!”",
    "🗯 “Kablo sağlam mı? Önce fiziksel katman!”",
    "🗯 “Loglar yalan söylemez.”",
    "🗯 “Bir şey bozulduysa, bir yerde bir config vardır.”",
  ];
  const miniNote = $("#miniNote");
  let noteIdx = 0;
  setInterval(() => {
    if (!miniNote) return;
    noteIdx = (noteIdx + 1) % notes.length;
    miniNote.textContent = notes[noteIdx];
  }, 4200);

  // --- Confetti (tiny)
  $("#confettiBtn")?.addEventListener("click", () => {
    burstConfetti(24);
    toast("🎉 Mini konfeti!");
  });

  // --- Easter egg: Konami-ish
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let idx = 0;

  $("#easterBtn")?.addEventListener("click", () => toast("🕵️ Klavyede: ↑↑↓↓←→←→BA dene 😄"));

  window.addEventListener("keydown", (e) => {
    const key = e.key;
    if (key.toLowerCase() === code[idx].toLowerCase()) {
      idx++;
      if (idx === code.length) {
        idx = 0;
        toast("🦸 Super Debug Mode: ON!");
        document.body.classList.toggle("debugmode");
        burstConfetti(42);
      }
    } else {
      idx = 0;
    }
  });

  // --- Jiggle name on hover/click
  const jiggle = $$("[data-jiggle]");
  jiggle.forEach(el => {
    el.addEventListener("click", () => {
      el.animate([
        { transform: "rotate(-1.8deg) translateY(0)" },
        { transform: "rotate(3deg) translateY(-2px)" },
        { transform: "rotate(-3deg) translateY(1px)" },
        { transform: "rotate(-1.8deg) translateY(0)" },
      ], { duration: 420, easing: "ease-out" });
    });
  });

  // --- Status text based on time
  const statusText = $("#statusText");
  if (statusText) {
    const h = new Date().getHours();
    statusText.textContent = (h >= 9 && h <= 18)
      ? "Available • Working hours"
      : "Available • After hours";
  }

  // --- Toast helper
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg){
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.color = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.textContent = "";
    }, 2600);
  }

  // --- Confetti helper (pure DOM)
  function burstConfetti(n = 18){
    const root = document.body;
    for (let i=0; i<n; i++){
      const s = document.createElement("span");
      s.className = "conf";
      s.style.left = (Math.random() * 100) + "vw";
      s.style.top = "-10px";
      s.style.setProperty("--r", (Math.random() * 360) + "deg");
      s.style.setProperty("--dx", ((Math.random() * 2 - 1) * 14) + "vw");
      s.style.setProperty("--dy", (70 + Math.random() * 30) + "vh");
      s.style.setProperty("--d", (800 + Math.random() * 600) + "ms");
      root.appendChild(s);
      setTimeout(() => s.remove(), 1800);
    }
  }

  // Inject confetti style once
  const confStyle = document.createElement("style");
  confStyle.textContent = `
    .conf{
      position: fixed;
      width: 14px;
      height: 10px;
      border: 3px solid var(--line);
      border-radius: 6px;
      background: linear-gradient(90deg, var(--primary), var(--primary2));
      box-shadow: 0 8px 0 rgba(0,0,0,.12);
      transform: rotate(var(--r));
      z-index: 80;
      animation: confFall var(--d) cubic-bezier(.2,.9,.2,1) forwards;
    }
    @keyframes confFall{
      to{ transform: translate(var(--dx), var(--dy)) rotate(calc(var(--r) + 180deg)); opacity: 0; }
    }
    body.debugmode .pcard{ outline: 3px dashed color-mix(in oklab, var(--accent) 70%, transparent); }
  `;
  document.head.appendChild(confStyle);
})();
