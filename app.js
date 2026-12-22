/* ==========================================================================
   Workflow Zero IT | Interactive Website Logic
   Zero external dependencies · Pure vanilla JS
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Dynamic Footer Year & Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const yearEl = document.getElementById("yearNow");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. Hero Two-Stage Triage Pipeline Interactive Demo
  // --------------------------------------------------------------------------
  const scenarios = {
    email: {
      prio: "P3 · NORMAL",
      prioColor: "#00e4ea",
      summary: "No dispatcher hold · Full diagnostics ready for the engineer",
      steps: [
        {
          title: "Ticket Submitted via Portal",
          desc: '"Email keeps prompting for password after laptop reboot." (Accounting Workstation #04)',
          time: "0:00s",
        },
        {
          title: "Stage 1 · Automated Triage",
          desc: "Marked P3 (single user). Pulls cloud sign-in logs, device compliance, and endpoint health automatically.",
          time: "0:42s",
        },
        {
          title: "Diagnostics Attached Automatically",
          desc: "Root cause found: expired login token and stale desktop credentials. Fix script queued for approval.",
          time: "1:18s",
        },
        {
          title: "Stage 2 · Senior Engineer Resolution",
          desc: "Skips Tier-1 queues. Senior engineer approves the token reset and confirms mail flow in minutes.",
          time: "Direct Queue",
        },
      ],
    },
    wan: {
      prio: "P1 · CRITICAL",
      prioColor: "#fca5a5",
      summary: "24/7 P1 Emergency · Senior engineer paged in 38 seconds",
      steps: [
        {
          title: "Office Firewall Alert Ingested",
          desc: "Primary fiber WAN dropped at Brickell Office. Automatic cellular failover engaged.",
          time: "0:00s",
        },
        {
          title: "Stage 1 · AI Triage & Blast Radius",
          desc: "Auto-classified P1 Critical (28 active office seats). Instant push + SMS dispatched to senior engineer.",
          time: "0:38s",
        },
        {
          title: "Diagnostics & ISP Packet Trace",
          desc: "WAN1 telemetry, modem status, and ISP circuit ID attached directly to support ticket.",
          time: "1:09s",
        },
        {
          title: "Stage 2 · Senior Engineer Response",
          desc: "Engineer online within 30-min SLA, confirms cellular failover stability, and opens ISP dispatch ticket.",
          time: "< 30 min 24/7",
        },
      ],
    },
    phish: {
      prio: "P1 · SECURITY",
      prioColor: "#fca5a5",
      summary: "Automated threat detection & account containment in under 2 minutes",
      steps: [
        {
          title: "Email & Endpoint Security Alert Triggered",
          desc: "Suspicious impossible-travel cloud login + wire-transfer phishing thread detected.",
          time: "0:00s",
        },
        {
          title: "Stage 1 · AI Triage & Containment Prep",
          desc: "Classified P1 Security Incident. Correlates cloud sign-in IP, device ID, and mailbox forwarding rules.",
          time: "0:42s",
        },
        {
          title: "Automated Evidence Packet Attached",
          desc: "Malicious message quarantined automatically; account lockout & session revocation playbook staged.",
          time: "1:14s",
        },
        {
          title: "Stage 2 · Senior Engineer Lockout",
          desc: "Senior engineer executes containment runbook, resets MFA via verified phone callback, and audits tenant.",
          time: "< 30 min 24/7",
        },
      ],
    },
  };

  const pipelineTabs = document.querySelectorAll(".pipeline-tab");
  const pipelineStepEls = document.querySelectorAll("#pipelineSteps .pipeline-step");
  const prioEl = document.getElementById("pipelinePrio");
  const summaryEl = document.getElementById("pipelineSummary");
  let activeStepTimer = null;
  let currentHighlight = 2;

  function renderScenario(key) {
    const data = scenarios[key];
    if (!data) return;

    if (prioEl) {
      prioEl.textContent = data.prio;
      prioEl.style.color = data.prioColor;
    }
    if (summaryEl) {
      summaryEl.textContent = data.summary;
    }

    data.steps.forEach((step, idx) => {
      const t = document.getElementById("pStep" + idx + "Title");
      const d = document.getElementById("pStep" + idx + "Desc");
      const tm = document.getElementById("pStep" + idx + "Time");
      if (t) t.textContent = step.title;
      if (d) d.textContent = step.desc;
      if (tm) tm.textContent = step.time;
    });

    currentHighlight = 0;
    updateStepVisuals(currentHighlight);
  }

  function updateStepVisuals(activeIndex) {
    pipelineStepEls.forEach((el, idx) => {
      el.classList.remove("is-active", "is-done");
      if (idx < activeIndex) {
        el.classList.add("is-done");
      } else if (idx === activeIndex) {
        el.classList.add("is-active");
      }
    });
  }

  pipelineTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      pipelineTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      renderScenario(tab.getAttribute("data-scenario"));
    });
  });

  // Gentle progression animation unless user prefers reduced motion
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion && pipelineStepEls.length > 0) {
    activeStepTimer = window.setInterval(() => {
      currentHighlight = (currentHighlight + 1) % 4;
      updateStepVisuals(currentHighlight);
    }, 2400);
  }

  // --------------------------------------------------------------------------
  // 3. Interactive Monthly Price Estimator (Exact Pricing & Floors)
  // --------------------------------------------------------------------------
  const PRICING = {
    core: { name: "Workflow Zero Core", rate: 135, floor: 1500 },
    complete: { name: "Workflow Zero Complete", rate: 175, floor: 1900 },
    extraSite: 250,
    afterHoursRate: 35,
    afterHoursFloor: 500,
  };

  const state = {
    seats: 20,
    plan: "complete",
    extraSites: 0,
    afterHours: false,
  };

  const estSeats = document.getElementById("estSeats");
  const estSeatsLabel = document.getElementById("estSeatsLabel");
  const btnPlanCore = document.getElementById("btnPlanCore");
  const btnPlanComplete = document.getElementById("btnPlanComplete");
  const siteMinus = document.getElementById("siteMinus");
  const sitePlus = document.getElementById("sitePlus");
  const estSitesVal = document.getElementById("estSitesVal");
  const estAfterHours = document.getElementById("estAfterHours");

  const estTotal = document.getElementById("estTotal");
  const estFloorNote = document.getElementById("estFloorNote");
  const estBaseLabel = document.getElementById("estBaseLabel");
  const estBaseAmt = document.getElementById("estBaseAmt");
  const estSitesRow = document.getElementById("estSitesRow");
  const estSitesLabel = document.getElementById("estSitesLabel");
  const estSitesAmt = document.getElementById("estSitesAmt");
  const estAfterHoursRow = document.getElementById("estAfterHoursRow");
  const estAfterHoursLabel = document.getElementById("estAfterHoursLabel");
  const estAfterHoursAmt = document.getElementById("estAfterHoursAmt");
  const estEffectiveSeat = document.getElementById("estEffectiveSeat");

  function fmtCurrency(amount) {
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function calculateEstimate() {
    const planDef = PRICING[state.plan];
    const rawBase = state.seats * planDef.rate;
    const floorApplied = rawBase < planDef.floor;
    const baseTotal = Math.max(rawBase, planDef.floor);

    const sitesTotal = state.extraSites * PRICING.extraSite;
    const afterHoursRaw = state.seats * PRICING.afterHoursRate;
    const afterHoursTotal = state.afterHours
      ? Math.max(afterHoursRaw, PRICING.afterHoursFloor)
      : 0;
    const afterHoursFloorApplied =
      state.afterHours && afterHoursRaw < PRICING.afterHoursFloor;

    const monthlyTotal = baseTotal + sitesTotal + afterHoursTotal;
    const effectivePerSeat = monthlyTotal / state.seats;

    return {
      planDef,
      rawBase,
      floorApplied,
      baseTotal,
      sitesTotal,
      afterHoursTotal,
      afterHoursFloorApplied,
      monthlyTotal,
      effectivePerSeat,
    };
  }

  function updateEstimatorUI() {
    if (!estTotal) return;
    const res = calculateEstimate();

    estSeatsLabel.textContent = state.seats + " seats";
    estSitesVal.textContent = String(state.extraSites);
    estTotal.innerHTML = fmtCurrency(res.monthlyTotal) + "<small> / mo</small>";

    if (res.floorApplied) {
      estFloorNote.style.display = "inline-flex";
      estFloorNote.textContent =
        "Minimum monthly floor applied (" + fmtCurrency(res.planDef.floor) + "/mo)";
    } else {
      estFloorNote.style.display = "none";
    }

    estBaseLabel.textContent =
      (state.plan === "core" ? "Core" : "Complete") +
      " Plan (" +
      state.seats +
      " × $" +
      res.planDef.rate +
      (res.floorApplied ? ", floor" : "") +
      ")";
    estBaseAmt.textContent = fmtCurrency(res.baseTotal) + "/mo";

    if (state.extraSites > 0) {
      estSitesRow.style.display = "flex";
      estSitesLabel.textContent =
        "Extra Office Sites (" + state.extraSites + " × $250)";
      estSitesAmt.textContent = fmtCurrency(res.sitesTotal) + "/mo";
    } else {
      estSitesRow.style.display = "none";
    }

    if (state.afterHours) {
      estAfterHoursRow.style.display = "flex";
      estAfterHoursLabel.textContent =
        "24/7 P2/P3 Retainer" + (res.afterHoursFloorApplied ? " ($500 min)" : "");
      estAfterHoursAmt.textContent = fmtCurrency(res.afterHoursTotal) + "/mo";
    } else {
      estAfterHoursRow.style.display = "none";
    }

    estEffectiveSeat.textContent = "$" + res.effectivePerSeat.toFixed(2) + "/seat";
  }

  if (estSeats) {
    estSeats.addEventListener("input", () => {
      state.seats = parseInt(estSeats.value, 10) || 10;
      updateEstimatorUI();
    });
  }

  function setPlan(planKey) {
    state.plan = planKey;
    if (btnPlanCore && btnPlanComplete) {
      btnPlanCore.classList.toggle("active", planKey === "core");
      btnPlanComplete.classList.toggle("active", planKey === "complete");
    }
    updateEstimatorUI();
  }

  if (btnPlanCore) btnPlanCore.addEventListener("click", () => setPlan("core"));
  if (btnPlanComplete) btnPlanComplete.addEventListener("click", () => setPlan("complete"));

  if (siteMinus) {
    siteMinus.addEventListener("click", () => {
      state.extraSites = Math.max(0, state.extraSites - 1);
      updateEstimatorUI();
    });
  }
  if (sitePlus) {
    sitePlus.addEventListener("click", () => {
      state.extraSites = Math.min(5, state.extraSites + 1);
      updateEstimatorUI();
    });
  }
  if (estAfterHours) {
    estAfterHours.addEventListener("change", () => {
      state.afterHours = estAfterHours.checked;
      updateEstimatorUI();
    });
  }

  // Pricing card CTA buttons pre-select plan in hidden form field & show banner
  document.querySelectorAll("[data-select-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const planKey = btn.getAttribute("data-select-plan");
      setPlan(planKey);
      const planLabel =
        planKey === "core"
          ? "Workflow Zero Core ($135/seat)"
          : "Workflow Zero Complete ($175/seat)";
      const leadPlan = document.getElementById("leadPlan");
      if (leadPlan) {
        leadPlan.value = planLabel;
      }
      if (formEstimateBanner) {
        formEstimateBanner.textContent = "Selected Plan: " + planLabel;
        formEstimateBanner.classList.add("visible");
      }
    });
  });

  // Pre-fill Discovery Form from Estimator
  const btnUseEstimate = document.getElementById("btnUseEstimate");
  const formEstimateBanner = document.getElementById("formEstimateBanner");
  const estimatorSummaryInput = document.getElementById("estimatorSummaryInput");

  if (btnUseEstimate) {
    btnUseEstimate.addEventListener("click", () => {
      const res = calculateEstimate();
      const summaryText =
        res.planDef.name +
        " · " +
        state.seats +
        " seats" +
        (state.extraSites > 0 ? " · +" + state.extraSites + " extra site(s)" : "") +
        (state.afterHours ? " · +24/7 P2/P3" : "") +
        " = " +
        fmtCurrency(res.monthlyTotal) +
        "/mo";

      const leadSeats = document.getElementById("leadSeats");
      const leadPlan = document.getElementById("leadPlan");
      if (leadSeats) leadSeats.value = String(state.seats);
      if (leadPlan) {
        leadPlan.value =
          state.plan === "core"
            ? "Workflow Zero Core ($135/seat)"
            : "Workflow Zero Complete ($175/seat)";
      }
      if (estimatorSummaryInput) estimatorSummaryInput.value = summaryText;
      if (formEstimateBanner) {
        formEstimateBanner.textContent = "Attached Estimate: " + summaryText;
        formEstimateBanner.classList.add("visible");
      }

      const bookSection = document.getElementById("book-call");
      if (bookSection) {
        bookSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const leadName = document.getElementById("leadName");
      if (leadName) {
        setTimeout(() => leadName.focus(), 450);
      }
    });
  }

  updateEstimatorUI();

  // --------------------------------------------------------------------------
  // 4. Interactive FAQ Accordion
  // --------------------------------------------------------------------------
  const faqItems = document.querySelectorAll("#faqList .faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-btn");
    const panel = item.querySelector(".faq-panel");
    if (!btn || !panel) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        const oBtn = other.querySelector(".faq-btn");
        const oPanel = other.querySelector(".faq-panel");
        if (oBtn) oBtn.setAttribute("aria-expanded", "false");
        if (oPanel) oPanel.style.maxHeight = "0px";
      });

      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // --------------------------------------------------------------------------
  // 5. Discovery Call Form (Cloudflare Pages / Endpoint-Ready + Zero-Loss Fallback)
  // --------------------------------------------------------------------------
  const discoveryForm = document.getElementById("discoveryForm");
  const formConfirmation = document.getElementById("formConfirmation");
  const confirmMessage = document.getElementById("confirmMessage");
  const copySummaryBtn = document.getElementById("copySummaryBtn");
  const mailtoFallbackBtn = document.getElementById("mailtoFallbackBtn");
  const resetFormBtn = document.getElementById("resetFormBtn");
  let lastSummary = "";

  if (discoveryForm) {
    discoveryForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(discoveryForm);
      const name = (formData.get("name") || "").toString().trim();
      const email = (formData.get("email") || "").toString().trim();
      const company = (formData.get("company") || "").toString().trim();
      const phone = (formData.get("phone") || "").toString().trim();
      const seats = (formData.get("seats") || "").toString().trim();
      const plan = (formData.get("plan") || "").toString().trim();
      const env = (formData.get("current_environment") || "").toString().trim();
      const notes = (formData.get("notes") || "").toString().trim();
      const est = (formData.get("estimator_summary") || "").toString().trim();

      lastSummary = [
        "Workflow Zero IT | 20-Minute Discovery Call Request",
        "---------------------------------------------------",
        "Name: " + name,
        "Email: " + email,
        phone ? "Phone: " + phone : null,
        "Company: " + company,
        "Team Size: " + seats + " seats",
        plan ? "Plan Interest: " + plan : null,
        env ? "Current Environment: " + env : null,
        est ? "Estimator Snapshot: " + est : null,
        notes ? "Notes: " + notes : null,
      ]
        .filter(Boolean)
        .join("\n");

      // Submit to configured endpoint (Web3Forms / Formspree / Cloudflare Pages Function)
      // or Netlify Forms if hosted on Netlify. Never fake delivery on plain static hosts.
      let submittedRemotely = false;
      const customEndpoint = (discoveryForm.getAttribute("data-endpoint") || "").trim();
      const isHttp = window.location.protocol.startsWith("http");
      const isNetlifyHost =
        window.location.hostname.endsWith(".netlify.app") ||
        window.location.hostname.endsWith(".netlify.live");

      if (isHttp && customEndpoint) {
        try {
          const resp = await fetch(customEndpoint, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: formData,
          });
          if (resp.ok) {
            submittedRemotely = true;
          }
        } catch (_err) {
          submittedRemotely = false;
        }
      } else if (isHttp && isNetlifyHost) {
        try {
          const encoded = new URLSearchParams(formData).toString();
          const resp = await fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: encoded,
          });
          if (resp.ok) {
            submittedRemotely = true;
          }
        } catch (_err) {
          submittedRemotely = false;
        }
      }

      if (mailtoFallbackBtn) {
        const subject = encodeURIComponent(
          "20-Min IT Discovery Call: " + company + " (" + seats + " seats)"
        );
        const body = encodeURIComponent(lastSummary);
        mailtoFallbackBtn.href =
          "mailto:hello@workflowzeroit.com?subject=" + subject + "&body=" + body;
      }

      if (confirmMessage) {
        confirmMessage.textContent = submittedRemotely
          ? "Thanks, " +
            name +
            "! Your discovery call request has been received. Expect a personal reply within 1 business day (Mon to Fri, 8:00 AM to 6:00 PM EST)."
          : "Thanks, " +
            name +
            "! Your request summary is ready below. Click 'Open in Email Client' or 'Copy Request Summary' to send it straight to our team, or book a slot on our live calendar or call (786) 548-0613.";
      }

      discoveryForm.style.display = "none";
      if (formConfirmation) formConfirmation.classList.add("visible");
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener("click", async () => {
      if (!lastSummary) return;
      try {
        await navigator.clipboard.writeText(lastSummary);
        const orig = copySummaryBtn.textContent;
        copySummaryBtn.textContent = "Copied to Clipboard!";
        setTimeout(() => {
          copySummaryBtn.textContent = orig;
        }, 2200);
      } catch (_err) {
        window.prompt("Copy your request summary:", lastSummary);
      }
    });
  }

  if (resetFormBtn && discoveryForm && formConfirmation) {
    resetFormBtn.addEventListener("click", () => {
      discoveryForm.reset();
      discoveryForm.style.display = "block";
      formConfirmation.classList.remove("visible");
    });
  }

  // --------------------------------------------------------------------------
  // 6. Subtle Scroll Reveals (Respects prefers-reduced-motion)
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll("[data-reveal]");
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealEls.length > 0 && !prefersReduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }
})();
