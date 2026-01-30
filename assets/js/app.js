(() => {
  "use strict";

  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

  // ===== Navbar scroll effect
  const nav = $("#navbar");
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (y > 40) nav?.classList.add("scrolled");
    else nav?.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ===== Mobile menu
  const mobileBtn = $("#mobile-menu-btn");
  const mobileMenu = $("#mobile-menu");
  mobileBtn?.addEventListener("click", () => mobileMenu?.classList.toggle("hidden"));
  $$("#mobile-menu a").forEach(a => a.addEventListener("click", () => mobileMenu?.classList.add("hidden")));

  // ===== Smooth scroll per anchor (solo se siamo su home)
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      const t = document.querySelector(href);
      if (!t) return;
      e.preventDefault();
      const offset = 92;
      const top = t.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  // ===== Reveal on scroll
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = $$(".reveal");
  if (reduceMotion) {
    revealEls.forEach(el => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const d = Number(el.dataset.delay || 0);
        el.style.transitionDelay = d ? d + "ms" : "0ms";
        requestAnimationFrame(() => el.classList.add("is-visible"));
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealEls.forEach(el => io.observe(el));
  }

  // ===== KPI counters (data-count)
  $$("[data-count]").forEach(el => {
    const target = Number(el.dataset.count || "0");
    let started = false;

    const kio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if(!en.isIntersecting || started) return;
        started = true;
        kio.disconnect();

        const duration = 900;
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / duration);
          el.textContent = String(Math.floor(target * p));
          if(p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.35 });

    kio.observe(el);
  });

  // ===== Accordion
  $$(".accordionItem").forEach(item => {
    const btn = item.querySelector(".accordionBtn");
    btn?.addEventListener("click", () => {
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  // ===== Modal lead magnet (1 sola volta)
  const modal = $("#promoModal");
  const modalClose = $("#promoClose");
  const promoOpen = $("#promoOpen");
  const key = "doop_promo_seen_v1";

  function openModal(){
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
    modalClose?.focus();
  }
  function closeModal(){
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
  }

  promoOpen?.addEventListener("click", openModal);
  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if(e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if(e.key === "Escape") closeModal(); });

  if(!localStorage.getItem(key)){
    setTimeout(() => {
      openModal();
      localStorage.setItem(key, "1");
    }, 1600);
  }

  // ===== Cookie bar (demo)
  const cookie = $("#cookieBar");
  const cookieAccept = $("#cookieAccept");
  const cookieReject = $("#cookieReject");
  const cookieKey = "doop_cookie_ok_v1";
  if(!localStorage.getItem(cookieKey)){
    setTimeout(() => cookie?.classList.add("open"), 600);
  }
  function closeCookie(val){
    localStorage.setItem(cookieKey, val);
    cookie?.classList.remove("open");
  }
  cookieAccept?.addEventListener("click", () => closeCookie("accepted"));
  cookieReject?.addEventListener("click", () => closeCookie("rejected"));

  // ===== WhatsApp FAB
  const waBtn = $("#waBtn");
  waBtn?.addEventListener("click", () => {
    const phone = waBtn.dataset.phone || "";
    const msg = encodeURIComponent("Ciao! Vorrei info sui vostri servizi e un preventivo rapido 😊");
    window.open("https://wa.me/" + phone + "?text=" + msg, "_blank", "noopener,noreferrer");
  });

  // ===== Chat widget (demo)
  const chatBtn = $("#chatBtn");
  const chatModal = $("#chatModal");
  const chatClose = $("#chatClose");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const chatMsgs = $("#chatMsgs");

  function openChat(){
    chatModal?.classList.add("open");
    chatModal?.setAttribute("aria-hidden","false");
    chatInput?.focus();
  }
  function closeChat(){
    chatModal?.classList.remove("open");
    chatModal?.setAttribute("aria-hidden","true");
  }
  chatBtn?.addEventListener("click", openChat);
  chatClose?.addEventListener("click", closeChat);
  chatModal?.addEventListener("click", (e) => { if(e.target === chatModal) closeChat(); });

  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = (chatInput?.value || "").trim();
    if(!text) return;

    const mine = document.createElement("div");
    mine.style.padding = "10px 12px";
    mine.style.borderRadius = "14px";
    mine.style.border = "1px solid rgba(0,0,0,.10)";
    mine.style.background = "rgba(233,30,140,.10)";
    mine.style.alignSelf = "flex-end";
    mine.textContent = text;

    chatMsgs?.appendChild(mine);
    chatInput.value = "";
    chatMsgs.scrollTop = chatMsgs.scrollHeight;

    setTimeout(() => {
      const bot = document.createElement("div");
      bot.style.padding = "10px 12px";
      bot.style.borderRadius = "14px";
      bot.style.border = "1px solid rgba(0,0,0,.10)";
      bot.style.background = "rgba(0,0,0,.04)";
      bot.textContent = "Perfetto ✅ Che attività hai e in che città? Ti diciamo cosa conviene fare prima.";
      chatMsgs?.appendChild(bot);
      chatMsgs.scrollTop = chatMsgs.scrollHeight;
    }, 420);
  });

  // ===== Form contatti (Formspree) – se offline: fallback a “success demo”
  const form = $("#contact-form");
  const success = $("#form-success");
  if(form){
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try{
        const fd = new FormData(form);
        const res = await fetch(form.action, { method:"POST", body: fd, headers: { "Accept":"application/json" }});
        if(res.ok){
          form.classList.add("hidden");
          success?.classList.remove("hidden");
          form.reset();
        } else {
          alert("Errore nell’invio del messaggio. Riprova tra poco.");
        }
      } catch(err){
        // demo fallback (utile se non c’è rete)
        form.classList.add("hidden");
        success?.classList.remove("hidden");
        form.reset();
      }
    });
  }

})();