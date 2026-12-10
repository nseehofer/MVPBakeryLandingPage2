/* =========================================================
   FIPPBA · Idea 2 · Interacciones compartidas
   ========================================================= */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("mainNav");
  var navToggle = document.getElementById("navToggle");

  /* ---------- Año actual ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header con estado scrolled ---------- */
  function updateHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------- Menú mobile accesible ---------- */
  function isMenuOpen() {
    return Boolean(nav && nav.classList.contains("is-open"));
  }

  function openMenu() {
    if (!nav || !navToggle || isMenuOpen()) return;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Cerrar menú");
    document.body.classList.add("no-scroll");
    var firstLink = nav.querySelector("a");
    if (firstLink) {
      window.requestAnimationFrame(function () {
        if (isMenuOpen()) firstLink.focus();
      });
    }
  }

  function closeMenu(returnFocus) {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("no-scroll");
    if (returnFocus) navToggle.focus();
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      if (isMenuOpen()) closeMenu(true);
      else openMenu();
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isMenuOpen()) closeMenu(true);
    });

    document.addEventListener("click", function (event) {
      if (!isMenuOpen()) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && isMenuOpen()) closeMenu(false);
    });
  }

  /* ---------- Scroll suave para enlaces internos ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    if (link.classList.contains("skip-link")) return;

    link.addEventListener("click", function (event) {
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      var target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (isMenuOpen()) closeMenu(false);

      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start"
      });

      if (window.history && window.history.replaceState) {
        try {
          window.history.replaceState(null, "", hash);
        } catch (error) {
          /* file:// puede bloquear replaceState; el scroll ya se realizó. */
        }
      }
    });
  });

  /* ---------- Scrollspy del índice de Nosotros ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc__link"));
  var tocSections = tocLinks
    .map(function (link) {
      var href = link.getAttribute("href");
      return href && href.charAt(0) === "#" ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  function setActiveSection(id) {
    tocLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if (tocLinks.length && tocSections.length) {
    var ticking = false;

    function updateActiveSection() {
      var offset = (header ? header.offsetHeight : 0) + 32;
      var current = tocSections[0].id;

      tocSections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= offset) current = section.id;
      });

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
        current = tocSections[tocSections.length - 1].id;
      }

      setActiveSection(current);
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateActiveSection);
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      var tocObserver = new IntersectionObserver(
        function () {
          updateActiveSection();
        },
        { rootMargin: "-12% 0px -68% 0px", threshold: 0 }
      );
      tocSections.forEach(function (section) {
        tocObserver.observe(section);
      });
    }

    tocLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setActiveSection(link.getAttribute("href").slice(1));
      });
    });

    updateActiveSection();
  }

  /* ---------- Historia expandible ---------- */
  var historyToggle = document.getElementById("historyToggle");
  var historyMore = document.getElementById("historyMore");
  var historyLabel = document.getElementById("historyToggleText");

  if (historyToggle && historyMore) {
    historyToggle.addEventListener("click", function () {
      var expanded = historyToggle.getAttribute("aria-expanded") === "true";
      historyToggle.setAttribute("aria-expanded", String(!expanded));
      historyMore.hidden = expanded;
      if (historyLabel) {
        historyLabel.textContent = expanded ? "Leer el acta completa" : "Cerrar acta";
      }
    });
  }

  /* ---------- Contadores de Inicio ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function finalCounterValue(element) {
    var target = parseInt(element.getAttribute("data-count"), 10) || 0;
    var suffix = element.getAttribute("data-suffix") || "";
    return target + suffix;
  }

  function animateCounter(element) {
    var target = parseInt(element.getAttribute("data-count"), 10) || 0;
    var suffix = element.getAttribute("data-suffix") || "";

    if (prefersReduced) {
      element.textContent = target + suffix;
      return;
    }

    element.textContent = "0" + suffix;
    var duration = 1200;
    var start = null;

    function frame(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window && !prefersReduced) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.45, rootMargin: "0px 0px -8% 0px" }
      );

      counters.forEach(function (counter) {
        counterObserver.observe(counter);
      });
    } else {
      counters.forEach(function (counter) {
        counter.textContent = finalCounterValue(counter);
      });
    }
  }

  /* ---------- Formulario de Contacto ---------- */
  var form = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(input, message) {
    var field = input.closest(".field");
    var error = document.querySelector('[data-error-for="' + input.id + '"]');

    if (field) field.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateField(input) {
    var value = input.value.trim();

    if (input.id === "nombre") {
      var nameOk = value.length >= 2;
      setFieldError(input, nameOk ? "" : "Ingresá tu nombre.");
      return nameOk;
    }

    if (input.id === "email") {
      var emailOk = emailPattern.test(value);
      setFieldError(input, emailOk ? "" : "Ingresá un correo electrónico válido.");
      return emailOk;
    }

    if (input.id === "telefono") {
      if (!value) {
        setFieldError(input, "");
        return true;
      }
      var digits = value.replace(/\D/g, "");
      var phoneOk = /^[+()0-9.\s-]{6,}$/.test(value) && digits.length >= 6;
      setFieldError(input, phoneOk ? "" : "Ingresá un teléfono válido, con código de área.");
      return phoneOk;
    }

    if (input.id === "mensaje") {
      var messageOk = value.length >= 10;
      setFieldError(input, messageOk ? "" : "Contanos brevemente tu consulta (mínimo 10 caracteres).");
      return messageOk;
    }

    return true;
  }

  if (form) {
    var formFields = Array.prototype.slice.call(
      form.querySelectorAll("input, select, textarea")
    );
    var validatedFields = ["nombre", "email", "telefono", "mensaje"]
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    validatedFields.forEach(function (input) {
      input.addEventListener("blur", function () {
        if (input.value.trim() !== "") validateField(input);
      });

      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("is-invalid")) validateField(input);
        if (formStatus && formStatus.classList.contains("is-success")) {
          formStatus.textContent = "";
          formStatus.className = "form-status";
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var valid = true;
      var firstInvalid = null;

      validatedFields.forEach(function (input) {
        var fieldValid = validateField(input);
        if (!fieldValid) valid = false;
        if (!fieldValid && !firstInvalid) firstInvalid = input;
      });

      if (!formStatus) return;

      if (!valid) {
        formStatus.textContent = "Revisá los campos marcados para poder enviar tu mensaje.";
        formStatus.className = "form-status is-error";
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formStatus.textContent = "¡Gracias por escribirnos! Tu mensaje fue enviado correctamente. Te responderemos a la brevedad.";
      formStatus.className = "form-status is-success";
      form.reset();

      formFields.forEach(function (input) {
        if (input.id) setFieldError(input, "");
      });
    });
  }
})();
