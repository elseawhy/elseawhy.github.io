/* ==========================================================================
   Portfolio Data Store (Single Source of Truth)
   Profile details and public GitHub repositories (github.com/elseawhy).
   ========================================================================== */

window.PortfolioData = (function buildPortfolioData() {
  const SITE_PAGES = [
    {
      id: "home",
      fileName: "index.html",
      label: "Home",
      title: "Home",
      description: "Overview, terminal and my main projects."
    },
    {
      id: "about",
      fileName: "about.html",
      label: "About",
      title: "About me",
      description: "Who I am, my Linux journey, daily setup and self-hosting."
    },
    {
      id: "academics",
      fileName: "academics.html",
      label: "Academics",
      title: "Education",
      description: "UTeM, STPM and secondary school at SMK Anderson, Ipoh."
    },
    {
      id: "projects",
      fileName: "projects.html",
      label: "Projects",
      title: "Projects",
      description: "My public GitHub repositories and open-source contributions."
    },
    {
      id: "qualities",
      fileName: "qualities.html",
      label: "Qualities",
      title: "Qualities and skills",
      description: "How I work and what I'm good at."
    },
    {
      id: "contact",
      fileName: "contact.html",
      label: "Contact",
      title: "Contact",
      description: "Email, GitHub and a contact form."
    }
  ];

  const PROFILE_INFO = {
    fullName: "Looi Ching Yun",
    handle: "elseawhy",
    institution: "Universiti Teknikal Malaysia Melaka",
    programme: "Bachelor of Computer Science, majoring in networking",
    yearOfStudy: "Second year",
    location: "Malaysia",
    email: "looicyun@gmail.com",
    githubUrl: "https://github.com/elseawhy"
  };

  /* Ordered with top projects (lazy, krabby, flyline) first */
  const PROJECTS = [
    {
      id: "lazy",
      title: "lazy",
      shortTitle: "lazy",
      category: "original",
      languageGroup: "shell",
      categoryLabel: "Top project",
      language: "Bash / Zsh",
      isFork: true,
      stars: 1,
      year: "2026",
      featured: true,
      summary: "A frecency tracker for Bash and Zsh that lets you jump to folders with cd and open files in your editor by typing part of their name.",
      problem: "I was tired of typing full paths, and the original rupa/z only tracks folders and makes you use a separate command instead of cd.",
      solution: "I rewrote it into a silent background helper that tracks folders in ~/.lazydir and files in ~/.lazyfile separately. Typing cd proj jumps to the best matching folder, and your editor opens the best matching file the same way.",
      highlights: "Automatically opens protected files with sudo -e while leaving normal files alone. Works out of the box in Bash and Zsh, pairs well with flyline, and comes with a man page.",
      techStack: ["Bash", "Zsh", "Tab completion"],
      repoUrl: "https://github.com/elseawhy/lazy"
    },
    {
      id: "krabby",
      title: "krabby",
      shortTitle: "krabby",
      category: "original",
      languageGroup: "shell",
      categoryLabel: "Top project",
      language: "Bash",
      isFork: false,
      stars: 0,
      year: "2026",
      featured: true,
      summary: "A wrapper around cargo that builds Rust programs tuned for your own CPU and keeps cargo-installed tools up to date.",
      problem: "I wanted every Rust tool I install to be built with native CPU flags, Clang LTO and the lld linker, without typing the same long list of flags each time.",
      solution: "krabby is a single Bash script that sets those flags for every build. For crates with C or C++ dependencies, it tests whether cross-language LTO actually helps, then caches the result so the test only runs once per crate. krabby update checks crates.io and Git for newer versions and rebuilds anything that's out of date.",
      highlights: "Detects the host target automatically across x86_64, AArch64 and RISC-V. Supports pinning crates with krabby hold and comes with a man page.",
      techStack: ["Bash", "Cargo", "LLVM / Clang", "lld"],
      repoUrl: "https://github.com/elseawhy/krabby"
    },
    {
      id: "flyline",
      title: "flyline",
      shortTitle: "flyline",
      category: "fork",
      languageGroup: "other",
      categoryLabel: "Contributor",
      language: "Rust",
      isFork: true,
      stars: 0,
      year: "2026",
      featured: true,
      summary: "A Bash plugin written in Rust that replaces readline with syntax highlighting, tooltips and fuzzy history search — an open-source project I actively contribute to.",
      problem: "Bash's default GNU readline has no live syntax highlighting, tooltips or modern fuzzy history search.",
      solution: "Flyline, created by HalFrgrd, replaces readline in Bash using Rust and Ratatui. I use it daily alongside lazy and have contributed multiple pull requests upstream.",
      highlights: "Written in Rust. Works smoothly with my lazy directory and file tracker.",
      techStack: ["Rust", "Bash", "Ratatui"],
      repoUrl: "https://github.com/elseawhy/flyline"
    },
    {
      id: "xdg-mimic",
      title: "xdg-mimic",
      shortTitle: "xdg-mimic",
      category: "original",
      languageGroup: "shell",
      categoryLabel: "My project",
      language: "Bash",
      isFork: false,
      stars: 0,
      year: "2026",
      featured: false,
      summary: "A drop-in replacement for xdg-mime that asks you which app to use when a file type has no default.",
      problem: "Without a full desktop environment like GNOME or KDE, xdg-open has no \"Open With\" menu. If a default app is missing, it either does nothing or opens the wrong program.",
      solution: "xdg-mimic sits in front of the real xdg-mime. When a program asks for the default app and there isn't a valid one, it lists your installed apps in a launcher, saves your choice as the new default and returns it. Every other command is passed straight to the real xdg-mime.",
      highlights: "Works with fuzzel, rofi, wofi, tofi, bemenu and dmenu, and picks whichever one you have installed. Shows app icons in fuzzel and rofi.",
      techStack: ["Bash", "XDG MIME", "Wayland", "fuzzel / rofi"],
      repoUrl: "https://github.com/elseawhy/xdg-mimic"
    },
    {
      id: "mem",
      title: "mem",
      shortTitle: "mem",
      category: "original",
      languageGroup: "shell",
      categoryLabel: "My project",
      language: "Bash",
      isFork: false,
      stars: 0,
      year: "2026",
      featured: false,
      summary: "A small script that tells you how much RAM a program is really using.",
      problem: "Most tools add up memory per process, so programs that share memory between many processes, like browsers, look much bigger than they are.",
      solution: "mem finds every process matching a name and adds up their PSS values from /proc/<pid>/smaps_rollup, which splits shared memory fairly between processes. It prints a single number in MB.",
      highlights: "mem --all shows total usage for everything. mem --gui asks for a program name through your launcher and shows the result as a notification. MIT licensed.",
      techStack: ["Bash", "Linux /proc", "pgrep", "awk"],
      repoUrl: "https://github.com/elseawhy/mem"
    },
    {
      id: "anifuzz",
      title: "anifuzz",
      shortTitle: "anifuzz",
      category: "fork",
      languageGroup: "shell",
      categoryLabel: "Fork",
      language: "Bash",
      isFork: true,
      stars: 0,
      year: "2026",
      featured: false,
      summary: "A fork of ani-cli that uses fuzzel menus instead of the terminal.",
      problem: "ani-cli is built around a terminal. I wanted to search and play shows straight from a keybind or app launcher without opening one.",
      solution: "I removed the terminal-only menus and replaced them with fuzzel. Picking a show and episode starts playback in mpv.",
      highlights: "Includes .desktop files so it shows up in your app launcher. anifuzz -c continues from your watch history. GPLv3, same as the original.",
      techStack: ["Bash", "fuzzel", "mpv", "curl"],
      repoUrl: "https://github.com/elseawhy/anifuzz"
    },
    {
      id: "patreon-dl",
      title: "patreon-dl",
      shortTitle: "patreon-dl",
      category: "fork",
      languageGroup: "other",
      categoryLabel: "Fork",
      language: "TypeScript",
      isFork: true,
      stars: 0,
      year: "2026",
      featured: false,
      summary: "A fork of patreon-dl that runs on Bun instead of Node.js.",
      problem: "The original tool needs Node.js. I use Bun and didn't want to install Node just for this.",
      solution: "I adapted the project to run on Bun, so it installs with bun add -g and runs without Node.js.",
      highlights: "Keeps the original features: downloading posts, collections and shop purchases you have access to, plus a built-in viewer for downloaded content.",
      techStack: ["TypeScript", "Bun"],
      repoUrl: "https://github.com/elseawhy/patreon-dl"
    }
  ];

  /* level: "strong" | "comfortable" | "learning" */
  const SKILLS = [
    { name: "Linux", level: "strong", detail: "Daily Linux user for over five years — comfortable in the terminal, configuring systems and troubleshooting. Currently running CachyOS with Labwc." },
    { name: "Bash", level: "comfortable", detail: "Used for my main tools: lazy, krabby, xdg-mimic and mem." },
    { name: "Self-hosting & Docker", level: "comfortable", detail: "Ran Docker containers on a Raspberry Pi 3B+ and self-hosted Plex Media Server for music streaming, Tailscale and Technitium DNS." },
    { name: "Git", level: "comfortable", detail: "Used daily for my own repositories, forks and upstream pull requests." },
    { name: "Rust", level: "comfortable", detail: "Contributed pull requests to flyline." },
    { name: "C++", level: "comfortable", detail: "Learned at UTeM through programming coursework." },
    { name: "Java", level: "comfortable", detail: "Learned at UTeM through object-oriented programming coursework." },
    { name: "SQL", level: "comfortable", detail: "Learned at UTeM — designing relational tables and writing SQL queries." }
  ];

  const SKILL_LEVEL_LABELS = {
    strong: "Strong",
    comfortable: "Comfortable",
    learning: "Learning"
  };

  const FAQ_RESPONSES = {
    linux: {
      question: "How did you get into Linux?",
      answer: "I started with WSL on my first laptop around 2018. In 2019 I picked up a Raspberry Pi 3B+ to try out self-hosting and Docker, then started dual-booting not long after. Later I dropped Windows completely and ended up on CachyOS with Labwc."
    },
    stack: {
      question: "What do you work with?",
      answer: "Linux is what I'm strongest in. I'm also comfortable with Bash, Rust, C++, Java, SQL, Git, Docker and self-hosting."
    },
    servers: {
      question: "What have you self-hosted?",
      answer: "I started on a Raspberry Pi 3B+ in 2019 with Docker containers, and I've also self-hosted Plex Media Server for music streaming, Tailscale and Technitium DNS on a Linux server."
    },
    github: {
      question: "Where can I see your code?",
      answer: "Everything on this site is public at github.com/elseawhy — mainly lazy, krabby and my contributions to flyline."
    }
  };

  const GITHUB_SYNC_SETTINGS = {
    username: "elseawhy",
    cacheStorageKey: "elseawhy_github_repos_cache_v1",
    cacheDurationMs: 30 * 60 * 1000,
    excludedRepositoryNames: ["elseawhy.github.io", "elseawhy"]
  };

  let activeSyncPromise = null;

  function isShellLanguage(languageName) {
    const normalizedLanguage = String(languageName || "").toLowerCase();
    return (
      normalizedLanguage === "shell" ||
      normalizedLanguage === "bash" ||
      normalizedLanguage === "zsh" ||
      normalizedLanguage === "fish"
    );
  }

  function extractRepositoryYear(repositoryRecord) {
    const timestampValue = repositoryRecord.pushed_at || repositoryRecord.updated_at || repositoryRecord.created_at || "";
    return timestampValue ? String(timestampValue).slice(0, 4) : "";
  }

  function formatRepositoryDate(repositoryRecord) {
    const timestampValue = repositoryRecord.pushed_at || repositoryRecord.updated_at || "";
    return timestampValue ? String(timestampValue).slice(0, 10) : "";
  }

  function buildTechStackFromGithub(repositoryRecord) {
    const stackItems = [];
    if (repositoryRecord.language) {
      stackItems.push(repositoryRecord.language);
    }
    if (Array.isArray(repositoryRecord.topics)) {
      repositoryRecord.topics.forEach(function appendTopic(topicName) {
        if (stackItems.length >= 4) {
          return;
        }
        const alreadyPresent = stackItems.some(function checkDuplicate(existingTag) {
          return existingTag.toLowerCase() === String(topicName).toLowerCase();
        });
        if (!alreadyPresent) {
          stackItems.push(String(topicName));
        }
      });
    }
    return stackItems.length ? stackItems : ["GitHub"];
  }

  function buildFallbackSummary(repositoryRecord) {
    if (repositoryRecord.description && String(repositoryRecord.description).trim()) {
      return String(repositoryRecord.description).trim();
    }
    if (repositoryRecord.language) {
      return "Public " + repositoryRecord.language + " repository on GitHub.";
    }
    return "Public repository on GitHub.";
  }

  function extractLicenseLabel(repositoryRecord) {
    if (
      repositoryRecord.license &&
      repositoryRecord.license.spdx_id &&
      repositoryRecord.license.spdx_id !== "NOASSERTION"
    ) {
      return repositoryRecord.license.spdx_id;
    }
    return "";
  }

  function mergeGithubRepositories(githubRepositories) {
    const excludedSet = new Set(
      GITHUB_SYNC_SETTINGS.excludedRepositoryNames.map(function lowerName(repoName) {
        return repoName.toLowerCase();
      })
    );

    const githubLookup = new Map();
    githubRepositories.forEach(function indexRepository(repositoryRecord) {
      if (!repositoryRecord || !repositoryRecord.name || repositoryRecord.private) {
        return;
      }
      const lowerRepoName = String(repositoryRecord.name).toLowerCase();
      if (excludedSet.has(lowerRepoName)) {
        return;
      }
      githubLookup.set(lowerRepoName, repositoryRecord);
    });

    const matchedKeys = new Set();
    const mergedProjects = PROJECTS.filter(function keepCurated(projectItem) {
      return !projectItem.isFromGithubOnly;
    }).map(function enrichCuratedProject(curatedProject) {
      const lookupKey = String(curatedProject.title || curatedProject.id).toLowerCase();
      const matchingRepo = githubLookup.get(lookupKey);
      if (!matchingRepo) {
        return curatedProject;
      }
      matchedKeys.add(lookupKey);
      return Object.assign({}, curatedProject, {
        stars: typeof matchingRepo.stargazers_count === "number" ? matchingRepo.stargazers_count : curatedProject.stars,
        year: extractRepositoryYear(matchingRepo) || curatedProject.year,
        updatedAt: formatRepositoryDate(matchingRepo),
        repoUrl: matchingRepo.html_url || curatedProject.repoUrl,
        homepage: matchingRepo.homepage || "",
        license: extractLicenseLabel(matchingRepo)
      });
    });

    githubRepositories.forEach(function appendNewRepository(repositoryRecord) {
      if (!repositoryRecord || !repositoryRecord.name || repositoryRecord.private || repositoryRecord.archived) {
        return;
      }
      const lookupKey = String(repositoryRecord.name).toLowerCase();
      if (excludedSet.has(lookupKey) || matchedKeys.has(lookupKey)) {
        return;
      }
      const languageLabel = repositoryRecord.language || "Code";
      const isForkRepository = Boolean(repositoryRecord.fork);
      mergedProjects.push({
        id: lookupKey.replace(/[^a-z0-9-]+/g, "-"),
        title: repositoryRecord.name,
        shortTitle: repositoryRecord.name,
        category: isForkRepository ? "fork" : "original",
        languageGroup: isShellLanguage(languageLabel) ? "shell" : "other",
        categoryLabel: isForkRepository ? "Fork" : "My project",
        language: languageLabel,
        isFork: isForkRepository,
        stars: typeof repositoryRecord.stargazers_count === "number" ? repositoryRecord.stargazers_count : 0,
        year: extractRepositoryYear(repositoryRecord),
        updatedAt: formatRepositoryDate(repositoryRecord),
        featured: false,
        summary: buildFallbackSummary(repositoryRecord),
        techStack: buildTechStackFromGithub(repositoryRecord),
        repoUrl: repositoryRecord.html_url,
        homepage: repositoryRecord.homepage || "",
        license: extractLicenseLabel(repositoryRecord),
        isFromGithubOnly: true
      });
    });

    PROJECTS.splice(0, PROJECTS.length);
    mergedProjects.forEach(function pushMergedItem(mergedItem) {
      PROJECTS.push(mergedItem);
    });
    return PROJECTS;
  }

  function readCachedRepositories() {
    try {
      const storedRaw = window.localStorage.getItem(GITHUB_SYNC_SETTINGS.cacheStorageKey);
      if (!storedRaw) {
        return null;
      }
      const parsedCache = JSON.parse(storedRaw);
      if (
        !parsedCache ||
        !Array.isArray(parsedCache.repositories) ||
        Date.now() - parsedCache.cachedAt > GITHUB_SYNC_SETTINGS.cacheDurationMs
      ) {
        return null;
      }
      return parsedCache.repositories;
    } catch (storageError) {
      return null;
    }
  }

  function writeCachedRepositories(repositories) {
    try {
      window.localStorage.setItem(
        GITHUB_SYNC_SETTINGS.cacheStorageKey,
        JSON.stringify({
          cachedAt: Date.now(),
          repositories: repositories
        })
      );
    } catch (storageError) {
      // Ignore storage restrictions gracefully
    }
  }

  function syncGithubProjects() {
    if (activeSyncPromise) {
      return activeSyncPromise;
    }

    const cachedRepositories = readCachedRepositories();
    if (cachedRepositories) {
      mergeGithubRepositories(cachedRepositories);
      activeSyncPromise = Promise.resolve({
        projects: PROJECTS,
        synced: true,
        fromCache: true
      });
      return activeSyncPromise;
    }

    if (typeof window.fetch !== "function" || window.location.protocol === "file:") {
      activeSyncPromise = Promise.resolve({
        projects: PROJECTS,
        synced: false,
        fromCache: false
      });
      return activeSyncPromise;
    }

    const apiEndpoint =
      "https://api.github.com/users/" +
      encodeURIComponent(GITHUB_SYNC_SETTINGS.username) +
      "/repos?per_page=100&sort=updated";

    activeSyncPromise = window
      .fetch(apiEndpoint, {
        headers: {
          Accept: "application/vnd.github+json"
        }
      })
      .then(function parseGithubResponse(response) {
        if (!response.ok) {
          throw new Error("GitHub API status " + response.status);
        }
        return response.json();
      })
      .then(function applyGithubData(repositories) {
        if (!Array.isArray(repositories)) {
          return { projects: PROJECTS, synced: false, fromCache: false };
        }
        writeCachedRepositories(repositories);
        mergeGithubRepositories(repositories);
        return { projects: PROJECTS, synced: true, fromCache: false };
      })
      .catch(function handleSyncFailure() {
        return { projects: PROJECTS, synced: false, fromCache: false };
      });

    return activeSyncPromise;
  }

  return {
    SITE_PAGES,
    PROFILE_INFO,
    PROJECTS,
    SKILLS,
    SKILL_LEVEL_LABELS,
    FAQ_RESPONSES,
    syncGithubProjects
  };
})();
