/* ==========================================================================
   Shared Portfolio Shell
   Consistent Header, Breadcrumbs, Recently Visited Trail, Footer,
   Command Palette (Ctrl+K), Display Preferences & Subtle Audio Feedback
   ========================================================================== */

window.PortfolioShell = (function buildPortfolioShell() {
  const STORAGE_KEYS = {
    preferences: "elseawhy_portfolio_preferences_v2",
    recentPages: "elseawhy_portfolio_recent_pages_v2"
  };

  const DEFAULT_PREFERENCES = {
    theme: "dark",
    contrast: "standard",
    fontScale: "normal",
    reducedMotion: false,
    soundEffects: false
  };

  let currentPreferences = loadPreferences();
  let audioContextInstance = null;

  function loadPreferences() {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEYS.preferences);
      if (!savedRaw) {
        return Object.assign({}, DEFAULT_PREFERENCES);
      }
      return Object.assign({}, DEFAULT_PREFERENCES, JSON.parse(savedRaw));
    } catch (_error) {
      return Object.assign({}, DEFAULT_PREFERENCES);
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(currentPreferences));
    } catch (_error) {
      // Ignore storage restrictions gracefully
    }
  }

  function applyPreferencesToDocument() {
    const rootElement = document.documentElement;
    rootElement.setAttribute("data-theme", currentPreferences.theme);
    rootElement.setAttribute("data-contrast", currentPreferences.contrast);
    rootElement.setAttribute("data-font-scale", currentPreferences.fontScale);
    rootElement.setAttribute("data-reduced-motion", String(Boolean(currentPreferences.reducedMotion)));
    syncPreferenceControlStates();
  }

  const PREFERENCE_MESSAGES = {
    theme: { dark: "Dark theme on", light: "Light theme on" },
    contrast: { standard: "Standard contrast", high: "High contrast on" },
    fontScale: { small: "Text size: 94%", normal: "Text size: 100%", large: "Text size: 110%", xlarge: "Text size: 118%" },
    reducedMotion: { true: "Animations off", false: "Animations on" },
    soundEffects: { true: "Sound on", false: "Sound off" }
  };

  function describePreference(preferenceKey, preferenceValue) {
    const messages = PREFERENCE_MESSAGES[preferenceKey];
    return messages ? messages[String(preferenceValue)] : "";
  }

  function updatePreference(preferenceKey, preferenceValue, announcementText) {
    currentPreferences[preferenceKey] = preferenceValue;
    savePreferences();
    applyPreferencesToDocument();
    playSubtleTone(540);
    const message = announcementText || describePreference(preferenceKey, preferenceValue);
    if (message) {
      showToast(message);
    }
  }

  function getPreferences() {
    return Object.assign({}, currentPreferences);
  }

  function playSubtleTone(frequencyHz) {
    if (!currentPreferences.soundEffects) {
      return;
    }
    try {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        return;
      }
      if (!audioContextInstance) {
        audioContextInstance = new AudioContextConstructor();
      }
      const oscillator = audioContextInstance.createOscillator();
      const gainNode = audioContextInstance.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequencyHz || 520, audioContextInstance.currentTime);
      gainNode.gain.setValueAtTime(0.035, audioContextInstance.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContextInstance.currentTime + 0.08);
      oscillator.connect(gainNode);
      gainNode.connect(audioContextInstance.destination);
      oscillator.start();
      oscillator.stop(audioContextInstance.currentTime + 0.085);
    } catch (_error) {
      // Audio playback unavailable
    }
  }

  function showToast(messageText) {
    let toastRegion = document.getElementById("toast-region");
    if (!toastRegion) {
      toastRegion = document.createElement("div");
      toastRegion.id = "toast-region";
      toastRegion.className = "toast-region";
      toastRegion.setAttribute("role", "status");
      toastRegion.setAttribute("aria-live", "polite");
      document.body.appendChild(toastRegion);
    }
    const toastElement = document.createElement("div");
    toastElement.className = "toast";
    toastElement.innerHTML =
      '<span class="status-dot" aria-hidden="true"></span><span>' + escapeHtml(messageText) + "</span>";
    toastRegion.appendChild(toastElement);
    window.setTimeout(function removeToast() {
      toastElement.style.opacity = "0";
      toastElement.style.transform = "translateY(8px)";
      window.setTimeout(function detachToast() {
        toastElement.remove();
      }, 180);
    }, 2800);
  }

  function escapeHtml(rawText) {
    return String(rawText)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function recordCurrentPageVisit(currentPageId) {
    const allPages = window.PortfolioData.SITE_PAGES;
    const matchedPage = allPages.find(function matchPage(pageItem) {
      return pageItem.id === currentPageId;
    });
    if (!matchedPage) {
      return [];
    }
    let visitedHistory = [];
    try {
      visitedHistory = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.recentPages) || "[]");
    } catch (_error) {
      visitedHistory = [];
    }
    const previousHistory = visitedHistory.filter(function keepOtherPages(item) {
      return item.id !== matchedPage.id;
    });
    const updatedHistory = [
      { id: matchedPage.id, label: matchedPage.label, fileName: matchedPage.fileName }
    ]
      .concat(previousHistory)
      .slice(0, 4);

    try {
      sessionStorage.setItem(STORAGE_KEYS.recentPages, JSON.stringify(updatedHistory));
    } catch (_error) {
      // Ignore sessionStorage restrictions
    }
    return previousHistory.slice(0, 3);
  }

  function renderHeader(currentPageId) {
    const headerHost = document.getElementById("site-header-host");
    if (!headerHost) {
      return;
    }

    const navLinksMarkup = window.PortfolioData.SITE_PAGES.map(function buildNavLink(pageItem) {
      const currentAttr = pageItem.id === currentPageId ? ' aria-current="page"' : "";
      return (
        '<a class="nav-link" href="' +
        pageItem.fileName +
        '"' +
        currentAttr +
        ">" +
        escapeHtml(pageItem.label) +
        "</a>"
      );
    }).join("");

    headerHost.innerHTML =
      '<div class="reading-progress" id="reading-progress" aria-hidden="true"></div>' +
      '<header class="site-header">' +
      '  <div class="container header-inner">' +
      '    <a class="brand-link" href="index.html" aria-label="elseawhy — Home">' +
      '      <span class="brand-mark" aria-hidden="true">&gt;_</span>' +
      '      <span>elseawhy<span style="color:var(--accent-primary);">.github.io</span></span>' +
      "    </a>" +
      '    <nav class="primary-nav" aria-label="Primary navigation">' +
      navLinksMarkup +
      "    </nav>" +
      '    <div class="header-actions">' +
      '      <button type="button" class="icon-button" data-action="open-palette" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '        <span class="button-label-desktop">Search</span> <kbd>Ctrl+K</kbd>' +
      "      </button>" +
      '      <button type="button" class="icon-button" data-action="open-a11y" aria-label="Display settings" title="Display settings">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>' +
      '        <span class="button-label-desktop">Display</span>' +
      "      </button>" +
      '      <button type="button" class="icon-button" data-action="toggle-theme" aria-label="Switch between dark and light theme" title="Dark / light theme">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>' +
      "      </button>" +
      '      <button type="button" class="icon-button mobile-menu-toggle" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Toggle navigation menu">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>' +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      '  <div class="mobile-nav-drawer" id="mobile-nav-drawer">' +
      '    <div class="container mobile-nav-list">' +
      navLinksMarkup +
      "    </div>" +
      "  </div>" +
      "</header>";
  }

  function renderContextBar(currentPageId, recentPages) {
    const contextHost = document.getElementById("context-bar-host");
    if (!contextHost || currentPageId === "home") {
      return;
    }
    const currentPage = window.PortfolioData.SITE_PAGES.find(function findCurrent(pageItem) {
      return pageItem.id === currentPageId;
    });
    if (!currentPage) {
      return;
    }

    const recentMarkup = recentPages.length
      ? "<span>Recently visited:</span>" +
        recentPages
          .map(function buildRecentLink(item) {
            return '<a href="' + item.fileName + '">' + escapeHtml(item.label) + "</a>";
          })
          .join("")
      : '<span>Press <kbd>Ctrl+K</kbd> to search</span>';

    contextHost.innerHTML =
      '<div class="context-bar">' +
      '  <div class="container context-bar-inner">' +
      '    <nav aria-label="Breadcrumb">' +
      '      <ol class="breadcrumbs">' +
      '        <li><a href="index.html">Home</a></li>' +
      '        <li aria-current="page">' + escapeHtml(currentPage.label) + "</li>" +
      "      </ol>" +
      "    </nav>" +
      '    <div class="recent-trail" aria-label="Recently visited pages">' +
      recentMarkup +
      "    </div>" +
      "  </div>" +
      "</div>";
  }

  function renderFooter() {
    const footerHost = document.getElementById("site-footer-host");
    if (!footerHost) {
      return;
    }
    const profile = window.PortfolioData.PROFILE_INFO;
    const navigationLinks = window.PortfolioData.SITE_PAGES.slice(0, 4)
      .map(function buildLink(pageItem) {
        return '<li><a href="' + pageItem.fileName + '">' + escapeHtml(pageItem.label) + "</a></li>";
      })
      .join("");
    const exploreLinks = window.PortfolioData.SITE_PAGES.slice(4)
      .map(function buildLink(pageItem) {
        return '<li><a href="' + pageItem.fileName + '">' + escapeHtml(pageItem.label) + "</a></li>";
      })
      .join("");

    footerHost.innerHTML =
      '<footer class="site-footer">' +
      '  <div class="container">' +
      '    <div class="footer-grid">' +
      "      <div>" +
      '        <a class="brand-link" href="index.html" style="margin-bottom:0.8rem;">' +
      '          <span class="brand-mark" aria-hidden="true">&gt;_</span>' +
      '          <span>' + escapeHtml(profile.fullName) + " (" + escapeHtml(profile.handle) + ")</span>" +
      "        </a>" +
      '        <p style="font-size:var(--text-sm);max-width:38ch;">' +
      "          Second-year Computer Science student at UTeM. I've used Linux for over five years and write small tools for it." +
      "        </p>" +
      '        <div class="badge badge-success"><span class="status-dot" aria-hidden="true"></span>Looking for an internship</div>' +
      "      </div>" +
      "      <div>" +
      '        <div class="footer-heading">Pages</div>' +
      '        <ul class="footer-links">' + navigationLinks + "</ul>" +
      "      </div>" +
      "      <div>" +
      '        <div class="footer-heading">More</div>' +
      '        <ul class="footer-links">' + exploreLinks + "</ul>" +
      "      </div>" +
      "      <div>" +
      '        <div class="footer-heading">Elsewhere</div>' +
      '        <ul class="footer-links">' +
      '          <li><a href="' + profile.githubUrl + '" target="_blank" rel="noopener noreferrer">GitHub (@' + escapeHtml(profile.handle) + ")</a></li>" +
      '          <li><a href="mailto:' + profile.email + '">' + escapeHtml(profile.email) + "</a></li>" +
      '          <li><a href="#top" data-action="open-palette">Search (Ctrl+K)</a></li>' +
      '          <li><a href="#top" data-action="open-a11y">Display settings</a></li>' +
      "        </ul>" +
      "      </div>" +
      "    </div>" +
      '    <div class="footer-bottom">' +
      '      <span>&copy; 2026 ' + escapeHtml(profile.fullName) + "</span>" +
      '      <a href="#top" class="button button-ghost button-sm">Back to top &uarr;</a>' +
      "    </div>" +
      "  </div>" +
      "</footer>";
  }

  function renderSharedModals() {
    const modalsContainer = document.createElement("div");
    modalsContainer.innerHTML =
      '<div class="modal-backdrop" id="command-palette-modal" role="dialog" aria-modal="true" aria-labelledby="palette-title">' +
      '  <div class="modal-panel">' +
      '    <div class="palette-search-row">' +
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '      <label id="palette-title" class="skip-link" for="palette-search-input">Search</label>' +
      '      <input id="palette-search-input" class="palette-input" type="text" placeholder="Search pages, projects or settings..." autocomplete="off" />' +
      '      <button type="button" class="icon-button" data-close-modal="command-palette-modal" aria-label="Close search">Esc</button>' +
      "    </div>" +
      '    <div class="palette-results" id="palette-results" role="listbox"></div>' +
      '    <div class="palette-footer">' +
      '      <span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> Move &nbsp;&middot;&nbsp; <kbd>Enter</kbd> Open &nbsp;&middot;&nbsp; <kbd>Esc</kbd> Close</span>' +
      "    </div>" +
      "  </div>" +
      "</div>" +
      '<div class="modal-backdrop" id="a11y-modal" role="dialog" aria-modal="true" aria-labelledby="a11y-modal-title">' +
      '  <div class="modal-panel">' +
      '    <div class="modal-header">' +
      '      <div><div class="eyebrow" style="margin-bottom:0.2rem;">Settings</div><h3 id="a11y-modal-title" style="margin:0;">Display settings</h3></div>' +
      '      <button type="button" class="icon-button" data-close-modal="a11y-modal" aria-label="Close display settings">&times;</button>' +
      "    </div>" +
      '    <div class="modal-body">' +
      '      <div class="a11y-row">' +
      '        <div><strong>Theme</strong><div class="field-hint">Dark or light</div></div>' +
      '        <div class="segmented-control" role="group" aria-label="Color Theme">' +
      '          <button type="button" data-pref-key="theme" data-pref-val="dark">Dark</button>' +
      '          <button type="button" data-pref-key="theme" data-pref-val="light">Light</button>' +
      "        </div>" +
      "      </div>" +
      '      <div class="a11y-row">' +
      '        <div><strong>Contrast</strong><div class="field-hint">Makes text and borders stand out more</div></div>' +
      '        <div class="segmented-control" role="group" aria-label="Contrast Mode">' +
      '          <button type="button" data-pref-key="contrast" data-pref-val="standard">Standard</button>' +
      '          <button type="button" data-pref-key="contrast" data-pref-val="high">High</button>' +
      "        </div>" +
      "      </div>" +
      '      <div class="a11y-row">' +
      '        <div><strong>Text size</strong><div class="field-hint">Applies to every page</div></div>' +
      '        <div class="segmented-control" role="group" aria-label="Text Scale">' +
      '          <button type="button" data-pref-key="fontScale" data-pref-val="small">94%</button>' +
      '          <button type="button" data-pref-key="fontScale" data-pref-val="normal">100%</button>' +
      '          <button type="button" data-pref-key="fontScale" data-pref-val="large">110%</button>' +
      '          <button type="button" data-pref-key="fontScale" data-pref-val="xlarge">118%</button>' +
      "        </div>" +
      "      </div>" +
      '      <div class="a11y-row">' +
      '        <div><strong>Animations</strong><div class="field-hint">Turn off if motion bothers you</div></div>' +
      '        <div class="segmented-control" role="group" aria-label="Animations">' +
      '          <button type="button" data-pref-key="reducedMotion" data-pref-val="false">On</button>' +
      '          <button type="button" data-pref-key="reducedMotion" data-pref-val="true">Off</button>' +
      "        </div>" +
      "      </div>" +
      '      <div class="a11y-row">' +
      '        <div><strong>Sound</strong><div class="field-hint">A short click when you press buttons</div></div>' +
      '        <div class="segmented-control" role="group" aria-label="Sound">' +
      '          <button type="button" data-pref-key="soundEffects" data-pref-val="false">Off</button>' +
      '          <button type="button" data-pref-key="soundEffects" data-pref-val="true">On</button>' +
      "        </div>" +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(modalsContainer);
  }

  function syncPreferenceControlStates() {
    document.querySelectorAll("[data-pref-key]").forEach(function updateSegmentBtn(buttonElement) {
      const keyName = buttonElement.getAttribute("data-pref-key");
      const rawValue = buttonElement.getAttribute("data-pref-val");
      const activeValue = String(currentPreferences[keyName]);
      buttonElement.setAttribute("aria-pressed", String(rawValue === activeValue));
    });
  }

  function openModal(modalId) {
    const modalElement = document.getElementById(modalId);
    if (!modalElement) {
      return;
    }
    modalElement.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (modalId === "command-palette-modal") {
      const searchInput = document.getElementById("palette-search-input");
      if (searchInput) {
        searchInput.value = "";
        renderPaletteItems("");
        window.setTimeout(function focusInput() {
          searchInput.focus();
        }, 40);
      }
    }
  }

  function closeModal(modalId) {
    const modalElement = document.getElementById(modalId);
    if (!modalElement) {
      return;
    }
    modalElement.classList.remove("is-open");
    const remainingOpen = document.querySelector(".modal-backdrop.is-open");
    if (!remainingOpen) {
      document.body.style.overflow = "";
    }
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach(function hideModal(modalElement) {
      modalElement.classList.remove("is-open");
    });
    document.body.style.overflow = "";
  }

  let paletteCommands = [];
  let activePaletteIndex = 0;

  function buildPaletteCommands() {
    const pageCommands = window.PortfolioData.SITE_PAGES.map(function mapPage(pageItem) {
      return {
        group: "Pages",
        label: "Go to " + pageItem.label,
        meta: pageItem.fileName,
        keywords: (pageItem.label + " " + pageItem.title + " " + pageItem.description).toLowerCase(),
        run: function navigatePage() {
          window.location.href = pageItem.fileName;
        }
      };
    });

    const projectCommands = window.PortfolioData.PROJECTS.map(function mapProject(projectItem) {
      return {
        group: "Projects",
        label: projectItem.shortTitle + " — " + projectItem.language,
        meta: projectItem.categoryLabel,
        keywords: (projectItem.title + " " + projectItem.techStack.join(" ") + " " + projectItem.summary).toLowerCase(),
        run: function openProject() {
          window.location.href = "projects.html#" + encodeURIComponent(projectItem.id);
        }
      };
    });

    const actionCommands = [
      {
        group: "Actions",
        label: "Switch dark / light theme",
        meta: "Theme",
        keywords: "theme dark light appearance color mode",
        run: function switchTheme() {
          const nextTheme = currentPreferences.theme === "dark" ? "light" : "dark";
          updatePreference("theme", nextTheme);
          closeModal("command-palette-modal");
        }
      },
      {
        group: "Actions",
        label: "Open display settings",
        meta: "Settings",
        keywords: "accessibility font size contrast motion audio display settings",
        run: function launchA11y() {
          closeModal("command-palette-modal");
          openModal("a11y-modal");
        }
      },
      {
        group: "Actions",
        label: "Copy email address (looicyun@gmail.com)",
        meta: "Contact",
        keywords: "copy email mail contact internship",
        run: function copyEmailAction() {
          copyToClipboard(window.PortfolioData.PROFILE_INFO.email, "Copied looicyun@gmail.com");
          closeModal("command-palette-modal");
        }
      },
      {
        group: "Actions",
        label: "Open GitHub profile (github.com/elseawhy)",
        meta: "GitHub",
        keywords: "github profile repositories open source",
        run: function openGithub() {
          window.open(window.PortfolioData.PROFILE_INFO.githubUrl, "_blank", "noopener,noreferrer");
          closeModal("command-palette-modal");
        }
      }
    ];

    return pageCommands.concat(actionCommands, projectCommands);
  }

  function renderPaletteItems(queryString) {
    const resultsElement = document.getElementById("palette-results");
    if (!resultsElement) {
      return;
    }
    const normalizedQuery = queryString.trim().toLowerCase();
    paletteCommands = buildPaletteCommands().filter(function filterCommand(commandItem) {
      if (!normalizedQuery) {
        return true;
      }
      return (
        commandItem.label.toLowerCase().includes(normalizedQuery) ||
        commandItem.keywords.includes(normalizedQuery)
      );
    });
    activePaletteIndex = 0;

    if (!paletteCommands.length) {
      resultsElement.innerHTML =
        '<div style="padding:1.25rem;text-align:center;color:var(--ink-muted);font-size:var(--text-sm);">No matching pages, repositories, or actions found for "' +
        escapeHtml(queryString) +
        '".</div>';
      return;
    }

    let lastGroup = "";
    resultsElement.innerHTML = paletteCommands
      .map(function buildItem(commandItem, itemIndex) {
        const groupHeader =
          commandItem.group !== lastGroup
            ? '<div class="palette-group-label">' + escapeHtml(commandItem.group) + "</div>"
            : "";
        lastGroup = commandItem.group;
        const activeClass = itemIndex === activePaletteIndex ? " is-active" : "";
        return (
          groupHeader +
          '<button type="button" class="palette-item' +
          activeClass +
          '" role="option" data-palette-index="' +
          itemIndex +
          '">' +
          "<span>" +
          escapeHtml(commandItem.label) +
          '</span><span class="palette-item-meta">' +
          escapeHtml(commandItem.meta) +
          "</span></button>"
        );
      })
      .join("");
  }

  function copyToClipboard(textToCopy, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(textToCopy)
        .then(function handleCopied() {
          playSubtleTone(680);
          showToast(successMessage || "Copied to clipboard");
        })
        .catch(function handleClipboardFallback() {
          fallbackCopy(textToCopy, successMessage);
        });
    } else {
      fallbackCopy(textToCopy, successMessage);
    }
  }

  function fallbackCopy(textToCopy, successMessage) {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = textToCopy;
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    try {
      document.execCommand("copy");
      showToast(successMessage || "Copied to clipboard");
    } catch (_error) {
      showToast("Copy failed — email: " + textToCopy);
    }
    temporaryInput.remove();
  }

  function attachGlobalListeners() {
    document.addEventListener("click", function handleGlobalClick(clickEvent) {
      const actionTrigger = clickEvent.target.closest("[data-action]");
      if (actionTrigger) {
        const actionName = actionTrigger.getAttribute("data-action");
        if (actionName === "toggle-theme") {
          const nextTheme = currentPreferences.theme === "dark" ? "light" : "dark";
          updatePreference("theme", nextTheme);
          return;
        }
        if (actionName === "open-palette") {
          clickEvent.preventDefault();
          openModal("command-palette-modal");
          return;
        }
        if (actionName === "open-a11y") {
          clickEvent.preventDefault();
          openModal("a11y-modal");
          return;
        }
        if (actionName === "copy-email") {
          copyToClipboard(window.PortfolioData.PROFILE_INFO.email, "Copied looicyun@gmail.com");
          return;
        }
      }

      const prefButton = clickEvent.target.closest("[data-pref-key]");
      if (prefButton) {
        const keyName = prefButton.getAttribute("data-pref-key");
        const rawValue = prefButton.getAttribute("data-pref-val");
        let parsedValue = rawValue;
        if (rawValue === "true") {
          parsedValue = true;
        } else if (rawValue === "false") {
          parsedValue = false;
        }
        updatePreference(keyName, parsedValue);
        return;
      }

      const closeTrigger = clickEvent.target.closest("[data-close-modal]");
      if (closeTrigger) {
        closeModal(closeTrigger.getAttribute("data-close-modal"));
        return;
      }

      if (clickEvent.target.classList && clickEvent.target.classList.contains("modal-backdrop")) {
        closeModal(clickEvent.target.id);
        return;
      }

      const paletteItem = clickEvent.target.closest("[data-palette-index]");
      if (paletteItem) {
        const chosenIndex = Number(paletteItem.getAttribute("data-palette-index"));
        if (paletteCommands[chosenIndex]) {
          paletteCommands[chosenIndex].run();
        }
      }
    });

    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const mobileDrawer = document.getElementById("mobile-nav-drawer");
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", function toggleMobileDrawer() {
        const nextOpen = !mobileDrawer.classList.contains("is-open");
        mobileDrawer.classList.toggle("is-open", nextOpen);
        mobileToggle.setAttribute("aria-expanded", String(nextOpen));
      });
    }

    const paletteInput = document.getElementById("palette-search-input");
    if (paletteInput) {
      paletteInput.addEventListener("input", function handlePaletteSearch() {
        renderPaletteItems(paletteInput.value);
      });
    }

    document.addEventListener("keydown", function handleGlobalKeydown(keyEvent) {
      if ((keyEvent.ctrlKey || keyEvent.metaKey) && keyEvent.key.toLowerCase() === "k") {
        keyEvent.preventDefault();
        openModal("command-palette-modal");
        return;
      }
      if (keyEvent.key === "Escape") {
        closeAllModals();
        return;
      }

      const paletteModal = document.getElementById("command-palette-modal");
      if (paletteModal && paletteModal.classList.contains("is-open") && paletteCommands.length) {
        if (keyEvent.key === "ArrowDown") {
          keyEvent.preventDefault();
          activePaletteIndex = (activePaletteIndex + 1) % paletteCommands.length;
          highlightActivePaletteItem();
        } else if (keyEvent.key === "ArrowUp") {
          keyEvent.preventDefault();
          activePaletteIndex = (activePaletteIndex - 1 + paletteCommands.length) % paletteCommands.length;
          highlightActivePaletteItem();
        } else if (keyEvent.key === "Enter") {
          keyEvent.preventDefault();
          if (paletteCommands[activePaletteIndex]) {
            paletteCommands[activePaletteIndex].run();
          }
        }
      }
    });

    window.addEventListener(
      "scroll",
      function updateReadingProgress() {
        const progressBar = document.getElementById("reading-progress");
        if (!progressBar) {
          return;
        }
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollableHeight > 0 ? Math.min(100, (window.scrollY / scrollableHeight) * 100) : 0;
        progressBar.style.width = percentage + "%";
      },
      { passive: true }
    );
  }

  function highlightActivePaletteItem() {
    document.querySelectorAll("[data-palette-index]").forEach(function toggleActive(buttonElement) {
      const buttonIndex = Number(buttonElement.getAttribute("data-palette-index"));
      const isSelected = buttonIndex === activePaletteIndex;
      buttonElement.classList.toggle("is-active", isSelected);
      if (isSelected) {
        buttonElement.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function initShell() {
    const currentPageId = document.body.getAttribute("data-page") || "home";
    applyPreferencesToDocument();
    const recentPages = recordCurrentPageVisit(currentPageId);
    renderHeader(currentPageId);
    renderContextBar(currentPageId, recentPages);
    renderFooter();
    renderSharedModals();
    syncPreferenceControlStates();
    attachGlobalListeners();
  }

  document.addEventListener("DOMContentLoaded", initShell);

  return {
    escapeHtml,
    showToast,
    copyToClipboard,
    openModal,
    closeModal,
    updatePreference,
    getPreferences,
    playSubtleTone
  };
})();
