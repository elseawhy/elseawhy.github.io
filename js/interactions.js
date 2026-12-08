/* ==========================================================================
   Page-Specific Interactive Controllers
   Home Terminal, Tabs, Project Filters & Modal, Skills Filter, Contact & Q&A
   ========================================================================== */

(function initPageInteractions() {
  document.addEventListener("DOMContentLoaded", function onReady() {
    const activePage = document.body.getAttribute("data-page");
    if (activePage === "home") {
      initHomeTerminal();
      renderFeaturedProjectsPreview();
      syncHomeRepositoryCounts();
    }
    if (activePage === "about") {
      initWorkflowTabs();
    }
    if (activePage === "projects") {
      initProjectsExplorer();
    }
    if (activePage === "qualities") {
      initSkillsExplorer();
    }
    if (activePage === "contact") {
      initContactForm();
      initQuickAskAssistant();
    }
  });

  /* ------------------------------------------------------------------------
     1. HOME PAGE — Interactive Bash Terminal
     ------------------------------------------------------------------------ */
  function initHomeTerminal() {
    const terminalOutput = document.getElementById("terminal-output");
    const terminalForm = document.getElementById("terminal-form");
    const terminalInput = document.getElementById("terminal-input");
    if (!terminalOutput || !terminalForm || !terminalInput) {
      return;
    }

    const commandHistory = [];
    let historyPointer = -1;

    function appendLine(textContent, cssClass) {
      const lineElement = document.createElement("div");
      if (cssClass) {
        lineElement.className = cssClass;
      }
      lineElement.textContent = textContent;
      terminalOutput.appendChild(lineElement);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }

    function executeCommand(rawCommand) {
      const trimmedCommand = rawCommand.trim();
      if (!trimmedCommand) {
        return;
      }
      commandHistory.unshift(trimmedCommand);
      historyPointer = -1;
      appendLine("elseawhy@cachyos:~$ " + trimmedCommand, "terminal-line-command");

      const parts = trimmedCommand.toLowerCase().split(/\s+/);
      const primaryCommand = parts[0];
      const argument = parts[1] || "";

      if (primaryCommand === "help") {
        appendLine("Commands:", "terminal-line-accent");
        appendLine("  whoami          — Who I am");
        appendLine("  uname -a        — My Linux setup");
        appendLine("  ls              — List all pages on this site");
        appendLine("  projects        — List my public GitHub repos");
        appendLine("  skills          — Languages and tools I use");
        appendLine("  theme           — Switch dark / light theme");
        appendLine("  open <page>     — Go to a page: about, academics, projects, qualities, contact");
        appendLine("  clear           — Clear the terminal");
        return;
      }

      if (primaryCommand === "whoami") {
        const profile = window.PortfolioData.PROFILE_INFO;
        appendLine(profile.fullName + " · @" + profile.handle, "terminal-line-accent");
        appendLine("Second-year " + profile.programme + " student at " + profile.institution);
        appendLine("Daily Linux user for over 5 years.");
        appendLine("GitHub: " + profile.githubUrl);
        return;
      }

      if (primaryCommand === "uname") {
        appendLine("Linux cachyos x86_64 GNU/Linux · CachyOS + Labwc", "terminal-line-accent");
        appendLine("Started on WSL in 2018 -> Raspberry Pi 3B+ & dual-boot in 2019 -> Linux full-time -> CachyOS today.");
        return;
      }

      if (primaryCommand === "ls") {
        const pageNames = window.PortfolioData.SITE_PAGES.map(function formatFile(pageItem) {
          return pageItem.fileName;
        }).join("   ");
        appendLine(pageNames);
        appendLine("Type 'open projects' or press Ctrl+K to jump to any page.", "terminal-line-muted");
        return;
      }

      if (primaryCommand === "projects") {
        window.PortfolioData.PROJECTS.forEach(function printProject(projectItem) {
          appendLine(
            "• " +
              projectItem.shortTitle.padEnd(13, " ") +
              " · " +
              projectItem.language +
              " — " +
              projectItem.summary
          );
        });
        return;
      }

      if (primaryCommand === "skills") {
        appendLine("Strong:       Linux");
        appendLine("Comfortable:  Bash, Rust, C++, Java, SQL, Git, Docker, self-hosting");
        return;
      }

      if (primaryCommand === "theme") {
        const currentPrefs = window.PortfolioShell.getPreferences();
        const nextTheme = currentPrefs.theme === "dark" ? "light" : "dark";
        window.PortfolioShell.updatePreference("theme", nextTheme);
        appendLine("Theme: " + nextTheme, "terminal-line-accent");
        return;
      }

      if (primaryCommand === "clear") {
        terminalOutput.innerHTML = "";
        appendLine("Cleared. Type 'help' for commands.", "terminal-line-muted");
        return;
      }

      if (primaryCommand === "open" || primaryCommand === "cd") {
        const routeAliases = {
          home: "index.html",
          about: "about.html",
          academics: "academics.html",
          projects: "projects.html",
          qualities: "qualities.html",
          contact: "contact.html"
        };
        const resolvedUrl = routeAliases[argument];
        if (resolvedUrl) {
          appendLine("Opening " + resolvedUrl + "...", "terminal-line-accent");
          window.setTimeout(function redirectNow() {
            window.location.href = resolvedUrl;
          }, 220);
        } else {
          appendLine("Pick one of: about, academics, projects, qualities, contact.", "terminal-line-muted");
        }
        return;
      }

      appendLine("Unknown command: " + primaryCommand + ". Type 'help' for a list.", "terminal-line-muted");
    }

    terminalForm.addEventListener("submit", function handleTerminalSubmit(submitEvent) {
      submitEvent.preventDefault();
      executeCommand(terminalInput.value);
      terminalInput.value = "";
    });

    terminalInput.addEventListener("keydown", function handleHistoryKeys(keyEvent) {
      if (keyEvent.key === "ArrowUp" && commandHistory.length) {
        keyEvent.preventDefault();
        historyPointer = Math.min(commandHistory.length - 1, historyPointer + 1);
        terminalInput.value = commandHistory[historyPointer];
      } else if (keyEvent.key === "ArrowDown") {
        keyEvent.preventDefault();
        historyPointer = Math.max(-1, historyPointer - 1);
        terminalInput.value = historyPointer >= 0 ? commandHistory[historyPointer] : "";
      }
    });

    document.querySelectorAll("[data-terminal-cmd]").forEach(function bindChip(chipButton) {
      chipButton.addEventListener("click", function runQuickChip() {
        executeCommand(chipButton.getAttribute("data-terminal-cmd"));
        terminalInput.focus();
      });
    });
  }

  function renderFeaturedProjectsPreview() {
    const previewContainer = document.getElementById("featured-projects-grid");
    if (!previewContainer) {
      return;
    }
    const escapeHtml = window.PortfolioShell.escapeHtml;
    const featuredItems = window.PortfolioData.PROJECTS.filter(function pickFeatured(projectItem) {
      return projectItem.featured;
    }).slice(0, 3);

    previewContainer.innerHTML = featuredItems
      .map(function buildFeaturedCard(projectItem) {
        const starSuffix = projectItem.stars > 0 ? " &middot; &#9733; " + projectItem.stars : "";
        return (
          '<article class="card card-interactive" style="display:flex;flex-direction:column;gap:0.85rem;">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">' +
          '    <span class="badge badge-accent">' + escapeHtml(projectItem.categoryLabel) + starSuffix + "</span>" +
          '    <span class="badge">' + escapeHtml(projectItem.language) + "</span>" +
          "  </div>" +
          '  <h3 style="margin:0;">' + escapeHtml(projectItem.shortTitle) + "</h3>" +
          '  <p style="margin:0;font-size:var(--text-sm);">' + escapeHtml(projectItem.summary) + "</p>" +
          '  <ul class="tag-list">' +
          projectItem.techStack
            .slice(0, 4)
            .map(function renderTag(techName) {
              return "<li>" + escapeHtml(techName) + "</li>";
            })
            .join("") +
          "  </ul>" +
          '  <div style="margin-top:auto;padding-top:0.5rem;display:flex;gap:0.5rem;flex-wrap:wrap;">' +
          '    <a class="button button-secondary button-sm" href="projects.html#' + encodeURIComponent(projectItem.id) + '">Read more &rarr;</a>' +
          '    <a class="button button-ghost button-sm" href="' + escapeHtml(projectItem.repoUrl) + '" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
  }

  function syncHomeRepositoryCounts() {
    if (!window.PortfolioData || typeof window.PortfolioData.syncGithubProjects !== "function") {
      return;
    }
    window.PortfolioData.syncGithubProjects().then(function handleHomeSync(syncResult) {
      if (!syncResult || !syncResult.synced) {
        return;
      }
      const totalRepositories = window.PortfolioData.PROJECTS.length;
      const metricValueElement = document.getElementById("home-repo-count");
      if (metricValueElement) {
        metricValueElement.textContent = totalRepositories + " repos";
      }
      const allProjectsLink = document.getElementById("home-all-projects-link");
      if (allProjectsLink) {
        allProjectsLink.textContent = "All " + totalRepositories + " projects \u2192";
      }
      renderFeaturedProjectsPreview();
    });
  }

  /* ------------------------------------------------------------------------
     2. ABOUT PAGE — Interactive Tabs
     ------------------------------------------------------------------------ */
  function initWorkflowTabs() {
    const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
    const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
    if (!tabButtons.length) {
      return;
    }

    function activateTab(selectedButton) {
      const targetPanelId = selectedButton.getAttribute("aria-controls");
      tabButtons.forEach(function updateButton(buttonElement) {
        const isCurrent = buttonElement === selectedButton;
        buttonElement.setAttribute("aria-selected", String(isCurrent));
        buttonElement.setAttribute("tabindex", isCurrent ? "0" : "-1");
      });
      tabPanels.forEach(function updatePanel(panelElement) {
        panelElement.hidden = panelElement.id !== targetPanelId;
      });
      window.PortfolioShell.playSubtleTone(540);
    }

    tabButtons.forEach(function attachTabListener(buttonElement, buttonIndex) {
      buttonElement.addEventListener("click", function handleTabClick() {
        activateTab(buttonElement);
      });
      buttonElement.addEventListener("keydown", function handleTabKey(keyEvent) {
        if (keyEvent.key === "ArrowRight") {
          const nextButton = tabButtons[(buttonIndex + 1) % tabButtons.length];
          nextButton.focus();
          activateTab(nextButton);
        } else if (keyEvent.key === "ArrowLeft") {
          const prevButton = tabButtons[(buttonIndex - 1 + tabButtons.length) % tabButtons.length];
          prevButton.focus();
          activateTab(prevButton);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. PROJECTS PAGE — Public GitHub Repositories
     ------------------------------------------------------------------------ */
  function initProjectsExplorer() {
    const gridContainer = document.getElementById("projects-grid");
    const countIndicator = document.getElementById("projects-count");
    const searchInput = document.getElementById("projects-search");
    const filterButtons = document.querySelectorAll("[data-project-filter]");
    if (!gridContainer) {
      return;
    }

    let selectedFilter = "all";
    let searchKeyword = "";

    function updateFilterChipCounts() {
      const allProjects = window.PortfolioData.PROJECTS;
      const countsByFilter = {
        all: allProjects.length,
        original: allProjects.filter(function isOriginal(item) {
          return item.category === "original";
        }).length,
        fork: allProjects.filter(function isFork(item) {
          return item.category === "fork";
        }).length,
        shell: allProjects.filter(function isShell(item) {
          return item.languageGroup === "shell";
        }).length,
        other: allProjects.filter(function isOther(item) {
          return item.languageGroup !== "shell";
        }).length
      };
      const labelsByFilter = {
        all: "All",
        original: "My tools",
        fork: "Forks & contributions",
        shell: "Bash / Shell",
        other: "Other languages"
      };

      filterButtons.forEach(function refreshChip(buttonElement) {
        const filterKey = buttonElement.getAttribute("data-project-filter");
        if (filterKey && Object.prototype.hasOwnProperty.call(countsByFilter, filterKey)) {
          buttonElement.textContent = labelsByFilter[filterKey] + " \u00b7 " + countsByFilter[filterKey];
        }
      });
    }

    function renderProjects() {
      const escapeHtml = window.PortfolioShell.escapeHtml;
      updateFilterChipCounts();
      const filteredProjects = window.PortfolioData.PROJECTS.filter(function matchProject(projectItem) {
        let matchesFilter = true;
        if (selectedFilter === "original") {
          matchesFilter = projectItem.category === "original";
        } else if (selectedFilter === "fork") {
          matchesFilter = projectItem.category === "fork";
        } else if (selectedFilter === "shell") {
          matchesFilter = projectItem.languageGroup === "shell";
        } else if (selectedFilter === "other") {
          matchesFilter = projectItem.languageGroup !== "shell";
        }
        const searchableText = (
          projectItem.title +
          " " +
          projectItem.summary +
          " " +
          projectItem.language +
          " " +
          projectItem.techStack.join(" ")
        ).toLowerCase();
        const matchesSearch = !searchKeyword || searchableText.includes(searchKeyword);
        return matchesFilter && matchesSearch;
      });

      if (countIndicator) {
        countIndicator.textContent =
          filteredProjects.length + " of " + window.PortfolioData.PROJECTS.length + " repositories";
      }

      if (!filteredProjects.length) {
        gridContainer.innerHTML =
          '<div class="card" style="grid-column:1/-1;text-align:center;padding:2.5rem;">' +
          "<h3>Nothing matched</h3>" +
          "<p>Try another search term or switch back to All.</p>" +
          '<button type="button" class="button button-primary button-sm" id="reset-project-filters">Show all</button>' +
          "</div>";
        const resetBtn = document.getElementById("reset-project-filters");
        if (resetBtn) {
          resetBtn.addEventListener("click", function resetAll() {
            selectedFilter = "all";
            searchKeyword = "";
            if (searchInput) {
              searchInput.value = "";
            }
            filterButtons.forEach(function resetChip(btn) {
              btn.setAttribute("aria-pressed", String(btn.getAttribute("data-project-filter") === "all"));
            });
            renderProjects();
          });
        }
        return;
      }

      gridContainer.innerHTML = filteredProjects
        .map(function buildProjectCard(projectItem) {
          const badgeClass = projectItem.isFork ? "badge-amber" : "badge-accent";
          const starBadge = projectItem.stars > 0 ? " &middot; &#9733; " + projectItem.stars : "";
          return (
            '<article class="card card-interactive project-card" id="project-' + escapeHtml(projectItem.id) + '">' +
            '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;">' +
            '    <span class="badge ' + badgeClass + '">' + escapeHtml(projectItem.categoryLabel) + starBadge + "</span>" +
            '    <span class="badge">' + escapeHtml(projectItem.language) + "</span>" +
            "  </div>" +
            '  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">' +
            '    <h3 style="margin:0;font-size:var(--text-lg);">' + escapeHtml(projectItem.title) + "</h3>" +
            '    <span class="font-mono" style="font-size:var(--text-xs);color:var(--ink-muted);">' + escapeHtml(projectItem.year) + "</span>" +
            "  </div>" +
            '  <p style="margin:0;font-size:var(--text-sm);">' + escapeHtml(projectItem.summary) + "</p>" +
            '  <ul class="tag-list">' +
            projectItem.techStack
              .map(function buildTag(techLabel) {
                return "<li>" + escapeHtml(techLabel) + "</li>";
              })
              .join("") +
            "  </ul>" +
            '  <div class="project-card-footer">' +
            '    <button type="button" class="button button-primary button-sm" data-open-project="' + escapeHtml(projectItem.id) + '">More info</button>' +
            '    <a class="button button-ghost button-sm" href="' + escapeHtml(projectItem.repoUrl) + '" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>' +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
    }

    function openProjectModal(projectId) {
      const projectItem = window.PortfolioData.PROJECTS.find(function findProject(item) {
        return item.id === projectId;
      });
      if (!projectItem) {
        return;
      }
      const escapeHtml = window.PortfolioShell.escapeHtml;
      const modalTitle = document.getElementById("project-modal-title");
      const modalBody = document.getElementById("project-modal-body");
      if (!modalTitle || !modalBody) {
        return;
      }

      modalTitle.textContent = projectItem.title;

      const starBadgeHtml =
        projectItem.stars > 0
          ? '  <span class="badge">&#9733; ' + escapeHtml(String(projectItem.stars)) + "</span>"
          : "";
      const licenseBadgeHtml = projectItem.license
        ? '  <span class="badge">' + escapeHtml(projectItem.license) + "</span>"
        : "";
      const homepageLinkHtml = projectItem.homepage
        ? '  <a class="button button-secondary button-sm" href="' + escapeHtml(projectItem.homepage) + '" target="_blank" rel="noopener noreferrer">Website &nearr;</a>'
        : "";

      let detailSectionsHtml = "";
      if (projectItem.problem && projectItem.solution) {
        detailSectionsHtml =
          '<div class="grid-2" style="margin-bottom:1rem;">' +
          '  <div class="card" style="background:var(--surface-subtle);">' +
          '    <div class="eyebrow" style="margin-bottom:0.35rem;">Why I built / forked it</div>' +
          '    <p style="margin:0;font-size:var(--text-sm);">' + escapeHtml(projectItem.problem) + "</p>" +
          "  </div>" +
          '  <div class="card" style="background:var(--surface-subtle);">' +
          '    <div class="eyebrow" style="margin-bottom:0.35rem;">How it works</div>' +
          '    <p style="margin:0;font-size:var(--text-sm);">' + escapeHtml(projectItem.solution) + "</p>" +
          "  </div>" +
          "</div>" +
          (projectItem.highlights
            ? '<div class="card" style="background:var(--accent-primary-soft);border-color:var(--border-accent);margin-bottom:1rem;">' +
              '  <div class="eyebrow" style="margin-bottom:0.35rem;">Details</div>' +
              '  <p style="margin:0;font-size:var(--text-sm);color:var(--ink-primary);">' + escapeHtml(projectItem.highlights) + "</p>" +
              "</div>"
            : "");
      } else {
        const updatedLine = projectItem.updatedAt
          ? "Last pushed on " + escapeHtml(projectItem.updatedAt) + "."
          : "Loaded directly from GitHub.";
        detailSectionsHtml =
          '<div class="card" style="background:var(--surface-subtle);margin-bottom:1rem;">' +
          '  <div class="eyebrow" style="margin-bottom:0.35rem;">GitHub repository</div>' +
          '  <p style="margin:0;font-size:var(--text-sm);">' + updatedLine + " View the source code and README directly on GitHub.</p>" +
          "</div>";
      }

      modalBody.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">' +
        '  <span class="badge ' + (projectItem.isFork ? "badge-amber" : "badge-accent") + '">' + escapeHtml(projectItem.categoryLabel) + "</span>" +
        '  <span class="badge">' + escapeHtml(projectItem.language) + "</span>" +
        (projectItem.year ? '  <span class="badge">' + escapeHtml(projectItem.year) + "</span>" : "") +
        starBadgeHtml +
        licenseBadgeHtml +
        "</div>" +
        '<p style="margin-bottom:1rem;">' + escapeHtml(projectItem.summary) + "</p>" +
        detailSectionsHtml +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">' +
        '  <ul class="tag-list">' +
        projectItem.techStack
          .map(function buildModalTag(tagText) {
            return "<li>" + escapeHtml(tagText) + "</li>";
          })
          .join("") +
        "  </ul>" +
        '  <div class="button-group">' +
        homepageLinkHtml +
        '    <a class="button button-primary button-sm" href="' + escapeHtml(projectItem.repoUrl) + '" target="_blank" rel="noopener noreferrer">Open on GitHub &nearr;</a>' +
        "  </div>" +
        "</div>";

      window.PortfolioShell.openModal("project-detail-modal");
    }

    filterButtons.forEach(function bindProjectFilter(buttonElement) {
      buttonElement.addEventListener("click", function handleFilterClick() {
        selectedFilter = buttonElement.getAttribute("data-project-filter");
        filterButtons.forEach(function syncChip(otherButton) {
          otherButton.setAttribute("aria-pressed", String(otherButton === buttonElement));
        });
        renderProjects();
        window.PortfolioShell.playSubtleTone(520);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function handleSearchInput() {
        searchKeyword = searchInput.value.trim().toLowerCase();
        renderProjects();
      });
    }

    gridContainer.addEventListener("click", function handleCardClick(clickEvent) {
      const openButton = clickEvent.target.closest("[data-open-project]");
      if (openButton) {
        openProjectModal(openButton.getAttribute("data-open-project"));
      }
    });

    function openMatchingHashProject() {
      if (!window.location.hash) {
        return false;
      }
      const hashProjectId = decodeURIComponent(window.location.hash.slice(1));
      const matched = window.PortfolioData.PROJECTS.find(function checkHash(item) {
        return item.id === hashProjectId;
      });
      if (matched) {
        window.setTimeout(function openFromHash() {
          openProjectModal(matched.id);
        }, 120);
        return true;
      }
      return false;
    }

    renderProjects();
    const openedFromCuratedHash = openMatchingHashProject();

    if (typeof window.PortfolioData.syncGithubProjects === "function") {
      window.PortfolioData.syncGithubProjects().then(function handleProjectSync(syncResult) {
        if (!syncResult || !syncResult.synced) {
          return;
        }
        renderProjects();
        if (!openedFromCuratedHash) {
          openMatchingHashProject();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. QUALITIES PAGE — Plain Skill Levels (Strong / Comfortable / Learning)
     ------------------------------------------------------------------------ */
  function initSkillsExplorer() {
    const skillsContainer = document.getElementById("skills-bars-list");
    const filterButtons = document.querySelectorAll("[data-skill-filter]");
    if (!skillsContainer) {
      return;
    }

    function renderSkills(selectedLevel) {
      const escapeHtml = window.PortfolioShell.escapeHtml;
      const levelLabels = window.PortfolioData.SKILL_LEVEL_LABELS || {
        strong: "Strong",
        comfortable: "Comfortable",
        learning: "Learning"
      };
      const filteredSkills = window.PortfolioData.SKILLS.filter(function matchSkill(skillItem) {
        return selectedLevel === "all" || skillItem.level === selectedLevel;
      });

      skillsContainer.innerHTML = filteredSkills
        .map(function buildSkillRow(skillItem) {
          const badgeStyle =
            skillItem.level === "strong"
              ? "badge-success"
              : skillItem.level === "comfortable"
                ? "badge-accent"
                : "badge-amber";
          const labelText = levelLabels[skillItem.level] || skillItem.level;
          return (
            '<div style="padding:0.9rem 0;border-bottom:1px solid var(--border-subtle);">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:0.35rem;">' +
            '    <strong style="font-size:var(--text-base);">' + escapeHtml(skillItem.name) + "</strong>" +
            '    <span class="badge ' + badgeStyle + '">' + escapeHtml(labelText) + "</span>" +
            "  </div>" +
            '  <p style="margin:0;font-size:var(--text-sm);">' + escapeHtml(skillItem.detail) + "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    filterButtons.forEach(function bindSkillFilter(buttonElement) {
      buttonElement.addEventListener("click", function handleSkillClick() {
        filterButtons.forEach(function syncSkillChip(otherButton) {
          otherButton.setAttribute("aria-pressed", String(otherButton === buttonElement));
        });
        renderSkills(buttonElement.getAttribute("data-skill-filter"));
        window.PortfolioShell.playSubtleTone(520);
      });
    });

    renderSkills("all");
  }

  /* ------------------------------------------------------------------------
     5. CONTACT PAGE — Form & Quick-Ask
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const contactForm = document.getElementById("contact-form");
    if (!contactForm) {
      return;
    }

    const senderNameInput = document.getElementById("sender-name");
    const senderEmailInput = document.getElementById("sender-email");
    const inquiryTopicSelect = document.getElementById("inquiry-topic");
    const inquiryMessageInput = document.getElementById("inquiry-message");
    const charCounter = document.getElementById("message-char-count");
    const statusBox = document.getElementById("form-status-box");

    function setFieldState(inputElement, errorElementId, errorMessage) {
      const errorElement = document.getElementById(errorElementId);
      if (errorMessage) {
        inputElement.classList.add("is-invalid");
        inputElement.classList.remove("is-valid");
        inputElement.setAttribute("aria-invalid", "true");
        if (errorElement) {
          errorElement.textContent = errorMessage;
        }
        return false;
      }
      inputElement.classList.remove("is-invalid");
      inputElement.classList.add("is-valid");
      inputElement.setAttribute("aria-invalid", "false");
      if (errorElement) {
        errorElement.textContent = "";
      }
      return true;
    }

    function validateName() {
      const trimmedName = senderNameInput.value.trim();
      if (trimmedName.length < 2) {
        return setFieldState(senderNameInput, "error-sender-name", "Please enter your name.");
      }
      return setFieldState(senderNameInput, "error-sender-name", "");
    }

    function validateEmail() {
      const trimmedEmail = senderEmailInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(trimmedEmail)) {
        return setFieldState(senderEmailInput, "error-sender-email", "Please enter a valid email address.");
      }
      return setFieldState(senderEmailInput, "error-sender-email", "");
    }

    function validateMessage() {
      const trimmedMessage = inquiryMessageInput.value.trim();
      if (charCounter) {
        charCounter.textContent = trimmedMessage.length + " / 600";
      }
      if (trimmedMessage.length < 10) {
        return setFieldState(
          inquiryMessageInput,
          "error-inquiry-message",
          "Please write at least 10 characters."
        );
      }
      return setFieldState(inquiryMessageInput, "error-inquiry-message", "");
    }

    senderNameInput.addEventListener("blur", validateName);
    senderEmailInput.addEventListener("blur", validateEmail);
    inquiryMessageInput.addEventListener("input", validateMessage);

    contactForm.addEventListener("submit", function handleContactSubmit(submitEvent) {
      submitEvent.preventDefault();
      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isMessageValid = validateMessage();

      if (!isNameValid || !isEmailValid || !isMessageValid) {
        window.PortfolioShell.showToast("Please check the highlighted fields.");
        return;
      }

      const subjectText = "[" + inquiryTopicSelect.value + "] Message from " + senderNameInput.value.trim();
      const bodyText =
        "From: " +
        senderNameInput.value.trim() +
        " - " +
        senderEmailInput.value.trim() +
        "\nTopic: " +
        inquiryTopicSelect.value +
        "\n\n" +
        inquiryMessageInput.value.trim();

      const mailtoHref =
        "mailto:" +
        window.PortfolioData.PROFILE_INFO.email +
        "?subject=" +
        encodeURIComponent(subjectText) +
        "&body=" +
        encodeURIComponent(bodyText);

      if (statusBox) {
        const escapeHtml = window.PortfolioShell.escapeHtml;
        statusBox.hidden = false;
        statusBox.innerHTML =
          '<div class="badge badge-success" style="margin-bottom:0.65rem;">Ready to send</div>' +
          "<p style='margin-bottom:0.75rem;font-size:var(--text-sm);color:var(--ink-primary);'>Thanks, <strong>" +
          escapeHtml(senderNameInput.value.trim()) +
          "</strong>. Since this site is hosted on GitHub Pages, click below to open your email app with the message filled in, or copy the text.</p>" +
          '<div class="button-group">' +
          '  <a class="button button-primary button-sm" href="' + mailtoHref + '">Open email app &nearr;</a>' +
          '  <button type="button" class="button button-secondary button-sm" id="copy-formatted-inquiry">Copy message</button>' +
          "</div>";

        const copyButton = document.getElementById("copy-formatted-inquiry");
        if (copyButton) {
          copyButton.addEventListener("click", function copyBody() {
            window.PortfolioShell.copyToClipboard(subjectText + "\n\n" + bodyText, "Message copied");
          });
        }
      }
      window.PortfolioShell.showToast("Message ready");
    });
  }

  function initQuickAskAssistant() {
    const chatLog = document.getElementById("quick-ask-log");
    const promptButtons = document.querySelectorAll("[data-faq-key]");
    if (!chatLog || !promptButtons.length) {
      return;
    }

    promptButtons.forEach(function bindFaqPrompt(buttonElement) {
      buttonElement.addEventListener("click", function answerQuestion() {
        const faqKey = buttonElement.getAttribute("data-faq-key");
        const entry = window.PortfolioData.FAQ_RESPONSES[faqKey];
        if (!entry) {
          return;
        }
        const userBubble = document.createElement("div");
        userBubble.className = "chat-bubble chat-bubble-user";
        userBubble.textContent = entry.question;
        chatLog.appendChild(userBubble);

        const botBubble = document.createElement("div");
        botBubble.className = "chat-bubble chat-bubble-bot";
        botBubble.textContent = entry.answer;
        chatLog.appendChild(botBubble);

        chatLog.scrollTop = chatLog.scrollHeight;
        window.PortfolioShell.playSubtleTone(600);
      });
    });
  }
})();
