(function () {
  "use strict";

  var STORE_KEY = "eva-portfolio-data";
  var THEME_KEY = "eva-portfolio-theme";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function loadData() {
    var base = window.SITE_DATA || {};
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return base;
      // shallow merge keeps the site alive if saved data is partial
      var out = Object.assign({}, base);
      Object.keys(saved).forEach(function (k) {
        if (saved[k] !== null && saved[k] !== undefined) out[k] = saved[k];
      });
      return out;
    } catch (e) {
      return base;
    }
  }

  /* ---------------- theme ---------------- */
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
  }
  function initTheme() {
    var saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    var mq = window.matchMedia("(prefers-color-scheme: light)");
    applyTheme(mq.matches ? "light" : "dark");
    mq.addEventListener && mq.addEventListener("change", function (e) {
      if (!localStorage.getItem(THEME_KEY)) applyTheme(e.matches ? "light" : "dark");
    });
  }

  /* ---------------- render ---------------- */
  function render(data) {
    var p = data.profile || {};
    var meta = data.meta || {};

    if (meta.title) document.title = meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && meta.description) desc.setAttribute("content", meta.description);

    document.querySelectorAll(".logo-text, #footer-name").forEach(function (n) {
      if (n.id === "footer-name") n.textContent = "© " + (p.name || "Ева") + " " + new Date().getFullYear();
      else n.textContent = p.name || "Ева";
    });
    if ($("logo-mark")) $("logo-mark").textContent = (p.name || "Е").trim().charAt(0);
    if ($("avatar")) $("avatar").textContent = (p.name || "Е").trim().charAt(0);
    if ($("hero-name")) $("hero-name").textContent = p.name || "";
    if ($("hero-eyebrow")) $("hero-eyebrow").textContent = p.role || "";
    if ($("hero-tagline")) $("hero-tagline").textContent = p.tagline || "";
    if ($("hero-location")) $("hero-location").textContent = p.location || "";

    // stats
    var stats = $("stats");
    if (stats) {
      stats.innerHTML = (data.stats || []).map(function (s) {
        return '<div><dt>' + esc(s.value) + '</dt><dd>' + esc(s.label) + '</dd></div>';
      }).join("");
    }

    // about
    var about = $("about-text");
    if (about) {
      about.innerHTML = (p.about || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");
    }
    var facts = $("facts");
    if (facts) {
      facts.innerHTML = (data.facts || []).map(function (f) {
        return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join("");
    }

    // skills
    var skills = $("skills-list");
    if (skills) {
      skills.innerHTML = (data.skills || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    }

    // projects
    var projects = $("projects-list");
    if (projects) {
      projects.innerHTML = (data.projects || []).map(function (pr) {
        var tags = (pr.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
        var link = pr.link && pr.link !== "#"
          ? '<a class="project-link" href="' + esc(pr.link) + '" target="_blank" rel="noopener">Открыть проект →</a>'
          : "";
        return '<article class="project reveal">' +
          "<h3>" + esc(pr.title) + "</h3>" +
          "<p>" + esc(pr.description) + "</p>" +
          '<div class="tags">' + tags + "</div>" + link +
          "</article>";
      }).join("");
    }

    // experience / education
    function timeline(el, items) {
      if (!el) return;
      el.innerHTML = (items || []).map(function (it) {
        return "<li>" +
          '<span class="period">' + esc(it.period) + "</span>" +
          "<h4>" + esc(it.title) + "</h4>" +
          '<span class="org">' + esc(it.company) + "</span>" +
          '<p class="desc">' + esc(it.description) + "</p>" +
          "</li>";
      }).join("");
    }
    timeline($("experience-list"), data.experience);
    timeline($("education-list"), data.education);

    // contacts
    var emailLink = $("contact-email");
    if (emailLink) {
      if (p.email) {
        emailLink.href = "mailto:" + p.email;
        emailLink.textContent = "Написать на " + p.email;
      } else {
        emailLink.style.display = "none";
      }
    }
    var tg = $("contact-telegram");
    if (tg) {
      if (p.telegramUrl) tg.href = p.telegramUrl;
      else tg.style.display = "none";
    }
    var links = $("contact-links");
    if (links) {
      var items = [];
      if (p.telegram) items.push('<a href="' + esc(p.telegramUrl || "#") + '" target="_blank" rel="noopener">Telegram ' + esc(p.telegram) + "</a>");
      if (p.github) items.push('<a href="' + esc(p.githubUrl || "#") + '" target="_blank" rel="noopener">' + esc(p.github) + "</a>");
      items.push('<a href="' + esc(p.resumeFile || "resume.html") + '">Резюме</a>');
      links.innerHTML = items.join("");
    }
    var resume = $("resume-link");
    if (resume) resume.href = p.resumeFile || "resume.html";
  }

  /* ---------------- ui behaviour ---------------- */
  function initUI() {
    var toggle = $("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var now = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(now);
        localStorage.setItem(THEME_KEY, now);
      });
    }

    var header = $("site-header");
    var onScroll = function () {
      if (header) header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var menuBtn = $("menu-btn");
    var nav = $("nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          nav.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      reveals.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i * 40, 240) + "ms";
        io.observe(el);
      });
    } else {
      reveals.forEach(function (el) { el.classList.add("visible"); });
    }
  }

  initTheme();
  render(loadData());
  initUI();
})();
