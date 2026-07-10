/* ================================================================
   MELAKA WEEKEND WALK — SCRIPT
   Coursework prototype interactions. No data leaves the page.

   Contents:
    1. Mobile navigation menu toggle
    2. Night mode toggle (localStorage preference)
    3. Itinerary route filter (luggage tags)
    4. Weekend style recommender (journal panel)
    5. Contact form validation + prototype success message
    6. Active navigation highlight (scroll spy)
    7. Back-to-top button
    8. Appear-on-scroll animation for [data-drift] elements
   ================================================================ */

(function () {
  "use strict";

  /* --------------------------------------------------------------
     1. MOBILE NAVIGATION MENU TOGGLE
     Adds/removes body.menu-open; the drawer itself is pure CSS.
     -------------------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const trailNav = document.getElementById("trailNav");

  function closeMenu() {
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  menuToggle.addEventListener("click", function () {
    const open = document.body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  });

  // Close the drawer after choosing a destination on mobile.
  trailNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu();
  });

  /* --------------------------------------------------------------
     2. NIGHT MODE TOGGLE
     Switches body.night-mode and remembers the choice in
     localStorage under "mww-night" so the evening-planning
     palette survives a page reload.
     -------------------------------------------------------------- */
  const nightToggle = document.getElementById("nightToggle");
  const NIGHT_KEY = "mww-night";

  function applyNight(on) {
    document.body.classList.toggle("night-mode", on);
    nightToggle.setAttribute("aria-pressed", String(on));
    nightToggle.setAttribute(
      "aria-label",
      on ? "Switch to day mode" : "Switch to night mode"
    );
  }

  // Restore any saved preference on load.
  try {
    applyNight(localStorage.getItem(NIGHT_KEY) === "on");
  } catch (err) {
    /* localStorage can be unavailable (e.g. privacy mode) — the
       toggle still works for the current visit. */
  }

  nightToggle.addEventListener("click", function () {
    const on = !document.body.classList.contains("night-mode");
    applyNight(on);
    try {
      localStorage.setItem(NIGHT_KEY, on ? "on" : "off");
    } catch (err) {
      /* ignore storage errors in the prototype */
    }
  });

  /* --------------------------------------------------------------
     3. ITINERARY ROUTE FILTER
     Each stop carries data-tags="day1 photo …". Clicking a
     luggage tag hides every stop that lacks the chosen tag.
     -------------------------------------------------------------- */
  const tagButtons = document.querySelectorAll(".luggage-tag");
  const stops = document.querySelectorAll(".route-line .stop");
  const routeEmpty = document.getElementById("routeEmpty");

  tagButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      // Move the picked state to the clicked tag (visual + assistive tech).
      tagButtons.forEach(function (b) {
        const picked = b === button;
        b.classList.toggle("is-picked", picked);
        b.setAttribute("aria-pressed", picked ? "true" : "false");
      });

      const want = button.dataset.sift;
      let shown = 0;

      stops.forEach(function (stop) {
        const tags = (stop.dataset.tags || "").split(/\s+/);
        const match = want === "all" || tags.indexOf(want) !== -1;
        stop.classList.toggle("is-offroute", !match);
        if (match) shown += 1;
      });

      routeEmpty.hidden = shown > 0;
    });
  });

  /* --------------------------------------------------------------
     4. WEEKEND STYLE RECOMMENDER
     Clicking Heritage / Food / Photography / Relaxed writes a
     suggested route into the journal panel with a short fade.
     -------------------------------------------------------------- */
  const routeBook = {
    heritage: {
      name: "Heritage weekend",
      note:
        "Start with Dutch Square, continue to St. Paul's Hill, then walk " +
        "toward A Famosa before sunset."
    },
    food: {
      name: "Food weekend",
      note:
        "Begin near Jonker Street, try local snacks, then end with a " +
        "relaxed caf\u00e9 stop."
    },
    photography: {
      name: "Photography weekend",
      note:
        "Visit colourful heritage streets early, capture river views, " +
        "then end at the Straits Mosque for sunset light."
    },
    relaxed: {
      name: "Relaxed weekend",
      note:
        "Keep the route short, focus on Melaka River, caf\u00e9s and one " +
        "or two heritage stops."
    }
  };

  const stylePicks = document.querySelectorAll(".style-pick");
  const journal = document.querySelector(".journal");
  const journalStyle = document.getElementById("journalStyle");
  const journalNote = document.getElementById("journalNote");

  stylePicks.forEach(function (pick) {
    pick.addEventListener("click", function () {
      stylePicks.forEach(function (p) {
        const chosen = p === pick;
        p.classList.toggle("is-chosen", chosen);
        p.setAttribute("aria-pressed", chosen ? "true" : "false");
      });

      const entry = routeBook[pick.dataset.style];
      if (!entry) return;

      // Fade out, swap the text, fade back in.
      journal.classList.add("is-writing");
      window.setTimeout(function () {
        journalStyle.textContent = entry.name;
        journalNote.textContent = entry.note;
        journal.classList.remove("is-writing");
      }, 170);
    });
  });

  /* --------------------------------------------------------------
     5. CONTACT FORM VALIDATION
     Front-end only: required fields + email format. On success a
     coursework prototype message is shown. Nothing is submitted
     to any server.
     -------------------------------------------------------------- */
  const slip = document.getElementById("tripSlip");
  const slipSuccess = document.getElementById("slipSuccess");
  const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function noteError(field, message) {
    const slot = slip.querySelector(
      '[data-error-for="' + field.id + '"]'
    );
    if (slot) slot.textContent = message;
    field.classList.toggle("is-wrong", message !== "");
  }

  function checkField(field) {
    const value = field.value.trim();

    if (field.hasAttribute("required") && value === "") {
      noteError(field, "This field is required.");
      return false;
    }
    if (field.type === "email" && !EMAIL_SHAPE.test(value)) {
      noteError(field, "Please enter a valid email address.");
      return false;
    }
    noteError(field, "");
    return true;
  }

  // Live re-check once the visitor edits a field.
  slip.querySelectorAll("input, select, textarea").forEach(function (field) {
    field.addEventListener("input", function () {
      if (field.classList.contains("is-wrong")) checkField(field);
    });
    field.addEventListener("change", function () {
      if (field.classList.contains("is-wrong")) checkField(field);
    });
  });

  slip.addEventListener("submit", function (event) {
    event.preventDefault(); // prototype: never actually submit

    let allGood = true;
    let firstBad = null;

    slip
      .querySelectorAll("input[required], select[required], textarea[required]")
      .forEach(function (field) {
        const ok = checkField(field);
        if (!ok && !firstBad) firstBad = field;
        allGood = allGood && ok;
      });

    if (!allGood) {
      slipSuccess.hidden = true;
      if (firstBad) firstBad.focus();
      return;
    }

    slipSuccess.hidden = false;
    slip.reset();
    slipSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* --------------------------------------------------------------
     6. ACTIVE NAVIGATION HIGHLIGHT (SCROLL SPY)
     An IntersectionObserver watches every section that has an id
     matching a nav link, and moves the .on-route class.
     -------------------------------------------------------------- */
  const navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".trail-link")
  );

  function markRoute(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle(
        "on-route",
        link.getAttribute("href") === "#" + id
      );
    });
  }

  const watched = ["about", "itinerary", "styles", "places", "checkins", "gallery", "video", "contact"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  const spy = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) markRoute(entry.target.id);
      });
    },
    { rootMargin: "-38% 0px -55% 0px" }
  );
  watched.forEach(function (section) {
    spy.observe(section);
  });

  // Near the very top, no section link should be highlighted "Home".
  window.addEventListener("scroll", function () {
    if (window.scrollY < 120) markRoute("top");
  }, { passive: true });

  /* --------------------------------------------------------------
     7. BACK-TO-TOP BUTTON
     Appears once the visitor scrolls past the cover.
     -------------------------------------------------------------- */
  const riseBtn = document.getElementById("riseBtn");

  window.addEventListener("scroll", function () {
    riseBtn.hidden = window.scrollY < 640;
  }, { passive: true });

  riseBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* --------------------------------------------------------------
     8. APPEAR-ON-SCROLL ANIMATION
     Elements marked data-drift start slightly lower and faded;
     an IntersectionObserver adds .has-arrived once they enter
     the viewport. Respects prefers-reduced-motion via CSS.
     -------------------------------------------------------------- */
  const drifters = document.querySelectorAll("[data-drift]");

  const arrival = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("has-arrived");
          observer.unobserve(entry.target); // animate once only
        }
      });
    },
    { threshold: 0.12 }
  );

  drifters.forEach(function (el) {
    arrival.observe(el);
  });

  /* --------------------------------------------------------------
     9. COPY CHECK-IN COORDINATES
     Each card's button copies its sample coordinate text to the
     clipboard. Uses the async Clipboard API when available and
     falls back to a hidden textarea + execCommand for older
     browsers / file:// contexts. No map app is opened and no
     navigation API is used — this is coursework route planning
     only.
     -------------------------------------------------------------- */
  const coordButtons = document.querySelectorAll(".coord-copy");
  const coordStatus = document.getElementById("coordStatus");

  function legacyCopy(text) {
    const scratch = document.createElement("textarea");
    scratch.value = text;
    scratch.setAttribute("readonly", "");
    scratch.style.position = "fixed";
    scratch.style.opacity = "0";
    document.body.appendChild(scratch);
    scratch.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(scratch);
    return ok;
  }

  function confirmCopy(button) {
    if (coordStatus) {
      coordStatus.textContent =
        "Coordinates copied for coursework route planning.";
    }
    const original = button.textContent;
    button.classList.add("is-copied");
    button.textContent = "Copied!";
    window.setTimeout(function () {
      button.classList.remove("is-copied");
      button.textContent = original.trim();
      if (coordStatus) coordStatus.textContent = "";
    }, 2200);
  }

  coordButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const text = button.dataset.copy || "";

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { confirmCopy(button); },
          function () { if (legacyCopy(text)) confirmCopy(button); }
        );
      } else if (legacyCopy(text)) {
        confirmCopy(button);
      }
    });
  });

  /* --------------------------------------------------------------
     10. REAL DESTINATION PHOTOS (progressive enhancement)
     Figures marked with data-photo receive a real photo <img>.
     If the JPG loads, the figure gains .has-photo and the photo
     replaces the illustration; if the file is absent (or fails),
     the original SVG artwork simply remains visible, so the page
     never shows a broken image.
     -------------------------------------------------------------- */
  document.querySelectorAll("figure[data-photo]").forEach(function (fig) {
    const art = fig.querySelector(".art-fallback");
    const photo = new Image();
    photo.className = "live-photo";
    photo.alt = fig.dataset.photoAlt || "";

    photo.addEventListener("load", function () {
      fig.classList.add("has-photo");
      if (art) art.setAttribute("aria-hidden", "true");
    });
    // on error: do nothing — the SVG fallback stays in place

    photo.src = fig.dataset.photo;
    fig.insertBefore(photo, art);
  });
})();
