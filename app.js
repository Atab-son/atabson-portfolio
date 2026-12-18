/**
 * ATABSON PORTFOLIO — RENDER ENGINE
 * Reads window.PORTFOLIO_DATA from portfolio-data.js and builds the page.
 */

(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) {
    console.error("PORTFOLIO_DATA not found. Check that portfolio-data.js is loaded.");
    return;
  }

  let activeCategory = "All";

  const padIndex = (num) => String(num).padStart(2, "0");

  const escapeHTML = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  function getCategories() {
    const base = Array.isArray(data.categories) ? [...data.categories] : ["All"];
    if (!base.includes("All")) {
      base.unshift("All");
    }
    (data.works || []).forEach((item) => {
      if (item.category && !base.includes(item.category)) {
        base.push(item.category);
      }
    });
    return base;
  }

  function renderProfile() {
    const p = data.profile;
    document.title = `${p.brandName} — Multi-Disciplinary Creative Portfolio`;

    document.getElementById("brand-name").textContent = p.brandName;
    document.getElementById("hero-kicker").textContent = p.kicker;
    document.getElementById("hero-edition").textContent = p.edition;
    document.getElementById("availability-text").textContent = p.availabilityText;

    document.getElementById("hero-headline").innerHTML = p.headline;
    document.getElementById("hero-subheadline").textContent = p.subheadline;

    const heroX = document.getElementById("hero-x-link");
    heroX.href = p.xUrl;
    heroX.textContent = `X (${p.xHandle}) ↗`;

    document.getElementById("contact-heading").textContent = data.contact.heading;
    document.getElementById("contact-subcopy").textContent = data.contact.subcopy;

    const emailLink = document.getElementById("contact-email-link");
    emailLink.href = `mailto:${p.gmail}`;
    emailLink.textContent = p.gmail;

    const mailtoBtn = document.getElementById("mailto-btn");
    mailtoBtn.href = `mailto:${p.gmail}`;

    const contactX = document.getElementById("contact-x-link");
    contactX.href = p.xUrl;
    contactX.textContent = p.xHandle;

    const visitXBtn = document.getElementById("visit-x-btn");
    visitXBtn.href = p.xUrl;

    document.getElementById("footer-copy").textContent = p.footerCopy;
  }

  function renderDisciplineStrip() {
    const strip = document.getElementById("discipline-strip");
    const categories = getCategories().filter((cat) => cat !== "All");

    strip.innerHTML = categories
      .map(
        (cat, idx) => `
        <button type="button" class="discipline-chip" data-jump-category="${escapeHTML(cat)}">
          <span class="chip-index">${padIndex(idx + 1)}</span>
          <span>${escapeHTML(cat)}</span>
        </button>
      `
      )
      .join("");

    strip.querySelectorAll("[data-jump-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-jump-category");
        renderCategoryTabs();
        renderWorks();
        document.getElementById("work").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderCategoryTabs() {
    const tabBar = document.getElementById("category-tabs");
    const categories = getCategories();
    const works = data.works || [];

    tabBar.innerHTML = categories
      .map((cat) => {
        const count =
          cat === "All"
            ? works.length
            : works.filter((w) => w.category === cat).length;
        const isActive = cat === activeCategory;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isActive}"
            class="filter-tab ${isActive ? "is-active" : ""}"
            data-category="${escapeHTML(cat)}"
          >
            <span>${escapeHTML(cat)}</span>
            <span class="filter-count">${count}</span>
          </button>
        `;
      })
      .join("");

    tabBar.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCategory = tab.getAttribute("data-category");
        renderCategoryTabs();
        renderWorks();
      });
    });
  }

  function renderWorks() {
    const grid = document.getElementById("work-grid");
    const works = data.works || [];
    const filtered =
      activeCategory === "All"
        ? works
        : works.filter((item) => item.category === activeCategory);

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          No samples in “${escapeHTML(activeCategory)}” yet—check back soon or follow ${escapeHTML(data.profile.xHandle)} on X.
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((item, idx) => {
        const linkText = item.linkLabel || "View on X";
        return `
          <article class="work-card">
            <div>
              <div class="work-card-top">
                <span class="work-index">${padIndex(idx + 1)}</span>
                <span class="work-category-badge">${escapeHTML(item.category)}</span>
              </div>
              <h3 class="work-title">${escapeHTML(item.title)}</h3>
              <p class="work-summary">${escapeHTML(item.summary)}</p>
            </div>

            <div class="work-card-footer">
              <span class="work-format">${escapeHTML(item.format || "Post on X")}</span>
              <a
                href="${escapeHTML(item.url || data.profile.xUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="work-link"
              >
                ${escapeHTML(linkText)} ↗
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCapabilities() {
    const container = document.getElementById("capabilities-list");
    const list = data.capabilities || [];

    container.innerHTML = list
      .map(
        (cap, idx) => `
        <div class="capability-row">
          <span class="capability-num">${padIndex(idx + 1)}</span>
          <h3 class="capability-title">${escapeHTML(cap.title)}</h3>
          <div class="capability-content">
            <p class="capability-desc">${escapeHTML(cap.description)}</p>
            <div class="capability-tags">
              ${(cap.tags || [])
                .map((tag) => `<span class="capability-tag">${escapeHTML(tag)}</span>`)
                .join("")}
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderBio() {
    document.getElementById("bio-pullquote").textContent = data.bio.pullquote;
    const bioContainer = document.getElementById("bio-paragraphs");
    bioContainer.innerHTML = (data.bio.paragraphs || [])
      .map((p) => `<p>${escapeHTML(p)}</p>`)
      .join("");
  }

  function setupCopyGmail() {
    const toast = document.getElementById("toast");
    const copyBtn = document.getElementById("copy-email-btn");
    let toastTimer;

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, 2400);
    }

    async function copyEmail() {
      const email = data.profile.gmail;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }

        showToast(`Copied ${email}`);
        if (copyBtn) {
          const original = copyBtn.textContent;
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => {
            copyBtn.textContent = original;
          }, 2000);
        }
      } catch (err) {
        showToast(`Email: ${email}`);
      }
    }

    document.querySelectorAll("[data-copy-trigger]").forEach((el) => {
      el.addEventListener("click", copyEmail);
    });
  }

  renderProfile();
  renderDisciplineStrip();
  renderCategoryTabs();
  renderWorks();
  renderCapabilities();
  renderBio();
  setupCopyGmail();
})();
