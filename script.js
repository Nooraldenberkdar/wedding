
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let lang = "ar";
  let lbIndex = 0;

  const pad = n => String(n).padStart(2, "0");

  // Wedding date: Damascus time (UTC+3)
  const weddingDate = new Date("2026-10-14T20:00:00+03:00");

  const setText = (id, value) => {
    const el = $(id);
    if (el) el.textContent = value;
  };

  // CONFIGURATION
  function applyConfig() {
    document.title =
      `${WEDDING.groom} & ${WEDDING.bride} | دعوة زفاف`;

    setText("#groomName", WEDDING.groom);
    setText("#brideName", WEDDING.bride);
    setText("#footerGroom", WEDDING.groom);
    setText("#footerBride", WEDDING.bride);

    setText("#venueName", WEDDING.venue);
    setText("#venueAddress", WEDDING.address);

    setText("#storyText", WEDDING.storyAr);
    setText("#dateLong", WEDDING.dateLongAr);

    if (WEDDING.monogram) {
      setText("#monogram", WEDDING.monogram);
    }

    if ($("#mapLink")) {
      $("#mapLink").href = WEDDING.mapsUrl;
    }

    const d = weddingDate;

    setText(
      "#heroDate",
      `${pad(d.getDate())} . ${pad(d.getMonth() + 1)} . ${d.getFullYear()}`
    );

    setText(
      "#dateNumeric",
      `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`
    );

    setText("#year", d.getFullYear());

    // Wedding program
    if ($("#programList")) {
      $("#programList").innerHTML = WEDDING.program.map((it, i) => `
        <div class="timeline-item" style="--i:${i}">
          <time>${it.time}</time>
          <span class="dot">${i === 0 ? "♡" : "✿"}</span>
          <p data-ar="${it.ar}" data-en="${it.en}">
            ${it.ar}
          </p>
        </div>
      `).join("");
    }

    // Gallery
    if ($("#gallery")) {
      $("#gallery").innerHTML = WEDDING.gallery.map((src, i) => `
        <button class="gallery-item"
          type="button"
          data-i="${i}"
          aria-label="فتح الصورة ${i + 1}">
          <img src="${src}"
            alt="صورة ${i + 1}"
            loading="lazy"
            onerror="this.parentElement.remove()">
        </button>
      `).join("");

      $$(".gallery-item").forEach(b => {
        b.addEventListener("click", () =>
          openLightbox(+b.dataset.i)
        );
      });
    }

    $$(".hero-copy>*").forEach((el, i) => {
      el.style.setProperty("--n", i);
    });

    if (WEDDING.music && $("#music")) {
      $("#music").src = WEDDING.music;
    }
  }

  // OUR MARRIAGE COUNTER
  function updateMarriageCounter() {
    const now = new Date();

    if (now < weddingDate) {
      ["years", "months", "days", "hours", "minutes", "seconds"]
        .forEach(id => setText("#" + id, "00"));
      return;
    }

    let years = now.getFullYear() - weddingDate.getFullYear();

    let anniversary = new Date(weddingDate);
    anniversary.setFullYear(weddingDate.getFullYear() + years);

    if (now < anniversary) years--;

    const start = new Date(weddingDate);
    start.setFullYear(weddingDate.getFullYear() + years);

    let months =
      (now.getFullYear() - start.getFullYear()) * 12 +
      now.getMonth() - start.getMonth();

    let monthStart = new Date(start);
    monthStart.setMonth(start.getMonth() + months);

    if (now < monthStart) {
      months--;
      monthStart = new Date(start);
      monthStart.setMonth(start.getMonth() + months);
    }

    const elapsed = now - monthStart;

    const days = Math.floor(elapsed / 86400000);
    const hours = Math.floor((elapsed % 86400000) / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);

    setText("#years", years);
    setText("#months", months);
    setText("#days", days);
    setText("#hours", pad(hours));
    setText("#minutes", pad(minutes));
    setText("#seconds", pad(seconds));
  }

  // LANGUAGE
  function setLanguage(next) {
    lang = next;

    document.documentElement.lang = lang;
    document.documentElement.dir =
      lang === "ar" ? "rtl" : "ltr";

    setText("#langBtn", lang === "ar" ? "EN" : "ع");

    $$("[data-ar][data-en]").forEach(el => {
      el.textContent = el.dataset[lang];
    });

    setText(
      "#dateLong",
      lang === "ar"
        ? WEDDING.dateLongAr
        : WEDDING.dateLongEn
    );

    setText(
      "#storyText",
      lang === "ar"
        ? WEDDING.storyAr
        : WEDDING.storyEn
    );

    const options = $$("#attendance option");

    if (options[0]) {
      options[0].textContent =
        lang === "ar" ? "سأحضر" : "I will attend";
    }

    if (options[1]) {
      options[1].textContent =
        lang === "ar"
          ? "لن أستطيع الحضور"
          : "I cannot attend";
    }

    if ($("#guestName")) {
      $("#guestName").placeholder =
        lang === "ar" ? "الاسم الكامل" : "Full name";
    }

    if ($("#guests")) {
      $("#guests").placeholder =
        lang === "ar" ? "عدد الأشخاص" : "Number of guests";
    }

    setText(
      "#rsvpBtn",
      lang === "ar" ? "إرسال التأكيد" : "Send RSVP"
    );

    setText(
      "#mapLink",
      lang === "ar" ? "عرض الموقع ⌖" : "Open location ⌖"
    );
  }

  // GALLERY LIGHTBOX
  const imgs = () =>
    [...$$(".gallery-item img")].map(i => i.src);

  function openLightbox(i) {
    const list = imgs();

    if (!list.length) return;

    lbIndex = (i + list.length) % list.length;

    let box = $(".lightbox");

    if (!box) {
      box = document.createElement("div");
      box.className = "lightbox";

      box.innerHTML = `
        <button class="lb-x" aria-label="إغلاق">×</button>
        <button class="lb-p" aria-label="السابق">‹</button>
        <button class="lb-n" aria-label="التالي">›</button>
        <img alt="">
      `;

      box.addEventListener("click", e => {
        if (
          e.target === box ||
          e.target.classList.contains("lb-x")
        ) {
          closeLightbox();
        } else if (e.target.classList.contains("lb-p")) {
          openLightbox(lbIndex - 1);
        } else if (e.target.classList.contains("lb-n")) {
          openLightbox(lbIndex + 1);
        }
      });

      document.body.appendChild(box);
    }

    box.querySelector("img").src = list[lbIndex];
  }

  function closeLightbox() {
    const box = $(".lightbox");
    if (box) box.remove();
  }

  document.addEventListener("keydown", e => {
    if (!$(".lightbox")) return;

    if (e.key === "Escape") closeLightbox();

    if (e.key === "ArrowLeft") {
      openLightbox(lbIndex + 1);
    }

    if (e.key === "ArrowRight") {
      openLightbox(lbIndex - 1);
    }
  });

  // MUSIC
  function setupMusic() {
    const btn = $("#musicBtn");
    const audio = $("#music");

    if (!btn || !audio) return;

    audio.addEventListener("error", () => {
      btn.classList.add("disabled");
    });

    btn.addEventListener("click", async () => {
      if (!audio.src || btn.classList.contains("disabled")) {
        return;
      }

      if (audio.paused) {
        try {
          await audio.play();
          btn.classList.add("playing");
        } catch (error) {
          console.log("Music playback failed:", error);
        }
      } else {
        audio.pause();
        btn.classList.remove("playing");
      }
    });
  }

  // RSVP
  function setupRsvp() {
    const form = $("#rsvpForm");

    if (!form) return;

    form.addEventListener("submit", e => {
      e.preventDefault();

      const name = $("#guestName").value.trim();
      const yes = $("#attendance").value === "yes";
      const n = $("#guests").value;

      if (!name) return;

      setText(
        "#rsvpStatus",
        lang === "ar"
          ? (
              yes
                ? `شكراً ${name} ❤️ تم تسجيل حضور ${n} شخص.`
                : `شكراً ${name} ❤️ تم تسجيل اعتذاركم عن الحضور.`
            )
          : (
              yes
                ? `Thank you ${name} ❤️ Attendance for ${n} guest(s) recorded.`
                : `Thank you ${name} ❤️ Your reply is recorded.`
            )
      );

      if (WEDDING.whatsapp) {
        const msg = yes
          ? `مرحباً، أنا ${name}. أؤكد حضوري مع ${n} شخص. مبارك مقدماً 🤍`
          : `مرحباً، أنا ${name}. أعتذر عن الحضور. مبارك مقدماً 🤍`;

        window.open(
          `https://wa.me/${WEDDING.whatsapp}?text=${encodeURIComponent(msg)}`,
          "_blank",
          "noopener"
        );
      }
    });
  }

  // FALLING PETALS
  function setupPetals() {
    if (reduced) return;

    const box = $("#petals");
    if (!box) return;

    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");

      p.textContent = i % 3 ? "✿" : "❀";

      p.style.cssText = `
        left:${Math.random() * 100}%;
        font-size:${12 + Math.random() * 14}px;
        animation-duration:${9 + Math.random() * 8}s;
        animation-delay:${Math.random() * 10}s;
        --dx:${(Math.random() - .5) * 120}px
      `;

      box.appendChild(p);
    }
  }

  // SCROLL REVEAL
  function setupReveal() {
    if (!("IntersectionObserver" in window)) return;

    document.documentElement.classList.add("js");

    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: .15 });

    $$(".section-heading,.count-card,.timeline-item,.map-card,.story-card,.gallery-item,.rsvp-form,.footer>*")
      .forEach((el, i) => {
        el.classList.add("reveal");

        if (!el.style.getPropertyValue("--i")) {
          el.style.setProperty(
            "--i",
            el.classList.contains("count-card") ||
            el.classList.contains("gallery-item")
              ? i % 4
              : 0
          );
        }

        io.observe(el);
      });
  }

  // SCROLL HINT AND PROGRESS BAR
  function setupScrollHint() {
    const hint = $("#scrollHint");
    const bar = $("#progress");

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? (window.scrollY / max) * 100 : 0;

      if (bar) bar.style.width = `${progress}%`;
      if (hint) hint.classList.toggle("hide", window.scrollY > 80);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (hint) {
      hint.addEventListener("click", () => {
        const target = $(".countdown");

        if (target) {
          target.scrollIntoView({
            behavior: reduced ? "auto" : "smooth"
          });
        }
      });
    }
  }

  // OPEN WEDDING INVITATION
  function openInvitation() {
    const env = $("#envelope");
    const app = $("#app");

    if (!env || !app) return;

    env.classList.add("open");

    document.body.classList.remove("locked");
    document.body.classList.add("started");

    app.setAttribute("aria-hidden", "false");

    const audio = $("#music");

    if (audio && audio.src) {
      audio.play()
        .then(() => {
          $("#musicBtn")?.classList.add("playing");
        })
        .catch(() => {});
    }

    setTimeout(() => {
      env.classList.add("gone");
    }, 1400);
  }

  // INITIALIZATION
  function init() {
    try {
      applyConfig();
    } catch (error) {
      console.error("Configuration error:", error);
    }

    updateMarriageCounter();
    setInterval(updateMarriageCounter, 1000);

    setupMusic();
    setupRsvp();
    setupPetals();
    setupReveal();
    setupScrollHint();

    $("#langBtn")?.addEventListener("click", () => {
      setLanguage(lang === "ar" ? "en" : "ar");
    });

    $("#openBtn")?.addEventListener("click", openInvitation);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
