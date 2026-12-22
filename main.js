/* =========================================================
   Ziad Amr Ghorap — Portfolio interactions
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  /* ---------- Current year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Sticky header state ---------- */
  const header = $("#site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 14);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuToggle = $("#menu-toggle");
  const mobileMenu = $("#mobile-menu");
  let menuOpen = false;

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => setMenu(!menuOpen));
    $$("a", mobileMenu).forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    document.addEventListener("pointerdown", (event) => {
      if (menuOpen && header && !header.contains(event.target)) setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && menuOpen) setMenu(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Active nav link (scroll spy) ---------- */
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
      });
    };
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------- Skill filters ---------- */
  const filterBtns = $$(".filter-btn");
  const skillCards = $$(".skill-card");
  const skillsGrid = $("#skills-grid");

  const applyFilter = (filter) => {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let shown = 0;
    skillCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.remove("is-filtering");
      if (match) {
        card.hidden = false;
        card.classList.add("is-visible");
        card.style.setProperty("--fd", Math.min(shown, 9) * 38 + "ms");
        // Restart the entrance animation for the new layout.
        void card.offsetWidth;
        card.classList.add("is-filtering");
        shown += 1;
      } else {
        card.hidden = true;
      }
    });

    if (skillsGrid) {
      skillsGrid.dataset.filter = filter;
      skillsGrid.setAttribute("aria-live", "polite");
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter || "all"));
  });

  if (skillsGrid) {
    skillsGrid.addEventListener("animationend", (event) => {
      const card = event.target.closest ? event.target.closest(".skill-card") : null;
      if (card) card.classList.remove("is-filtering");
    });
  }

  /* ---------- Toast + clipboard ---------- */
  const toast = $("#toast");
  const toastText = $("#toast-text");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // Fall through to the legacy path below.
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  };

  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const ok = await copyText(value);
      const label = btn.getAttribute("data-copy-label") || "Copied to clipboard";
      if (ok) {
        showToast(label);
        btn.classList.add("is-copied");
        window.setTimeout(() => btn.classList.remove("is-copied"), 1600);
      } else {
        showToast("Couldn't copy automatically — please copy it manually.");
      }
    });
  });

  /* ---------- Certificates modal ---------- */
  const CERTIFICATES = {
    tableau: {
      title: "Tableau",
      issuer: "Mazen Analytics",
      date: "Nov 03, 2026",
      code: "MAZ-86B67C-C8ED08-984CBE",
      desc: "Transforming data into clear visual reports, meaningful dashboards, and actionable business insights.",
      img: "certificate-tableau.jpg",
      pdf: "certificate-tableau.pdf",
      download: "Ziad-Ghorap-Tableau-Certificate.pdf"
    },
    business: {
      title: "Business Fundamentals",
      issuer: "Mazen Analytics",
      date: "Nov 01, 2026",
      code: "MAZ-F9AC7E-7E67AD-AC3B93",
      desc: "Essential business concepts, practical tools, and applied skills for connecting data to real decisions.",
      img: "certificate-business.jpg",
      pdf: "certificate-business.pdf",
      download: "Ziad-Ghorap-Business-Fundamentals-Certificate.pdf"
    },
    excel: {
      title: "Excel for Data Analysis",
      issuer: "Mazen Analytics",
      date: "Oct 31, 2026",
      code: "MAZ-149705-DA79E0-DA371C",
      desc: "Formulas, data organization, analysis, reporting, and practical spreadsheet-based decision making.",
      img: "certificate-excel.jpg",
      pdf: "certificate-excel.pdf",
      download: "Ziad-Ghorap-Excel-Certificate.pdf"
    },
    statistics: {
      title: "Statistics",
      issuer: "Mazen Analytics",
      date: "Oct 23, 2026",
      code: "MAZ-3270F7-1C6DF1-226743",
      desc: "Statistical thinking, data interpretation, analytical methods, and evidence-based decision making.",
      img: "certificate-statistics.jpg",
      pdf: "certificate-statistics.pdf",
      download: "Ziad-Ghorap-Statistics-Certificate.pdf"
    }
  };

  const modal = $("#cert-modal");
  const modalClose = $("#modal-close");
  const modalImg = $("#cert-modal-img");
  const modalTitle = $("#cert-modal-title");
  const modalIssuer = $("#cert-modal-issuer");
  const modalDesc = $("#cert-modal-desc");
  const modalDate = $("#cert-modal-date");
  const modalCode = $("#cert-modal-code");
  const modalPdf = $("#cert-modal-pdf");
  const modalCopy = $("#cert-modal-copy");
  let lastFocusedTrigger = null;
  let activeCertificate = null;

  const openCertificate = (key, trigger) => {
    const cert = CERTIFICATES[key];
    if (!cert || !modal) return;
    activeCertificate = cert;
    lastFocusedTrigger = trigger || null;

    modalImg.src = cert.img;
    modalImg.alt = cert.issuer + " Certificate of Completion in " + cert.title + ", awarded to Ziad Amr Ghorap on " + cert.date;
    modalTitle.textContent = cert.title;
    modalIssuer.textContent = cert.issuer;
    modalDesc.textContent = cert.desc;
    modalDate.textContent = cert.date;
    modalCode.textContent = cert.code;
    modalPdf.href = cert.pdf;
    modalPdf.setAttribute("download", cert.download);
    modalPdf.setAttribute("aria-label", "Download " + cert.title + " certificate PDF");

    if (typeof modal.showModal === "function") {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    document.body.classList.add("modal-open");
    window.setTimeout(() => {
      if (modalClose) modalClose.focus();
    }, 60);
  };

  const closeCertificate = () => {
    if (!modal || !modal.open) return;
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  };

  $$("[data-cert-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => openCertificate(trigger.getAttribute("data-cert-open"), trigger));
  });

  if (modal) {
    if (modalClose) modalClose.addEventListener("click", closeCertificate);

    // Clicking the dimmed backdrop (outside the card) closes the dialog.
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeCertificate();
    });

    modal.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      activeCertificate = null;
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus({ preventScroll: true });
      }
      lastFocusedTrigger = null;
    });

    if (modalCopy) {
      modalCopy.addEventListener("click", async () => {
        if (!activeCertificate) return;
        const ok = await copyText(activeCertificate.code);
        showToast(ok ? "Certificate ID copied" : "Couldn't copy automatically — please copy it manually.");
      });
    }
  }

  /* ---------- Hero portrait parallax ---------- */
  const heroCard = $("#hero-card");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (heroCard && finePointer && !reduceMotion.matches) {
    let targetX = 0;
    let targetY = 0;
    let rafId = null;

    const paintHero = () => {
      heroCard.style.setProperty("--hx", targetX.toFixed(3));
      heroCard.style.setProperty("--hy", targetY.toFixed(3));
      rafId = null;
    };

    const queueHero = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(paintHero);
    };

    heroCard.addEventListener("pointermove", (event) => {
      const rect = heroCard.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      queueHero();
    });

    heroCard.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      queueHero();
    });
  }

  /* ---------- Contact panel spotlight ---------- */
  const contactPanel = $("#contact-panel");
  if (contactPanel && finePointer && !reduceMotion.matches) {
    let contactRaf = null;
    let contactX = 0;
    let contactY = 0;

    const paintContact = () => {
      contactPanel.style.setProperty("--mx", contactX + "px");
      contactPanel.style.setProperty("--my", contactY + "px");
      contactRaf = null;
    };

    contactPanel.addEventListener("pointermove", (event) => {
      const rect = contactPanel.getBoundingClientRect();
      contactX = Math.round(event.clientX - rect.left);
      contactY = Math.round(event.clientY - rect.top);
      if (contactRaf === null) contactRaf = window.requestAnimationFrame(paintContact);
    });
  }

  /* ---------- Image fallback (keeps layout clean if an asset is missing) ---------- */
  $$("img").forEach((img) => {
    img.addEventListener("error", () => {
      img.style.visibility = "hidden";
    });
  });
})();
