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
      description: "Who I am, what I study and what I work with."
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
      id: "linux",
      fileName: "linux.html",
      label: "Linux",
      title: "Linux",
      description: "How I got into Linux and what I use it for today."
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
    institution: "Universiti Teknikal Malaysia Melaka (UTeM)",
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
      solution: "I rewrote it into a silent background helper that tracks both folders (~/.lazydir) and files (~/.lazyfile) separately. Typing cd proj jumps to the best matching folder, and your editor opens the best matching file the same way.",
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
      techStack: ["Bash", "Rust", "Cargo", "LLVM / Clang", "lld"],
      repoUrl: "https://github.com/elseawhy/krabby"
    },
    {
      id: "flyline",
      title: "flyline",
      shortTitle: "flyline",
      category: "fork",
      languageGroup: "rust-ts",
      categoryLabel: "Contributor",
      language: "Rust",
      isFork: true,
      stars: 0,
      year: "2026",
      featured: true,
      summary: "A Bash plugin written in Rust that replaces readline with syntax highlighting, tooltips and fuzzy history search — an open-source project I actively contribute to.",
      problem: "Bash's default GNU readline has no live syntax highlighting, tooltips or modern fuzzy history search.",
      solution: "Flyline (by HalFrgrd) replaces readline in Bash using Rust and Ratatui. I use it daily alongside lazy and have contributed multiple pull requests upstream.",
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
      languageGroup: "rust-ts",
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
    { name: "Linux", level: "strong", detail: "Daily driver for over five years. Currently on CachyOS with Labwc." },
    { name: "Bash", level: "strong", detail: "Used for my main tools: lazy, krabby, xdg-mimic and mem." },
    { name: "Self-hosting, Oracle Cloud & AWS", level: "comfortable", detail: "Ran a server on Oracle Cloud with Plex Media Server (for streaming music), Tailscale and Technitium DNS, plus a Raspberry Pi 3B+ with Docker and AWS web hosting." },
    { name: "Git", level: "comfortable", detail: "Used daily for my own repositories, forks and upstream pull requests." },
    { name: "Rust", level: "comfortable", detail: "Contributed pull requests to flyline and built krabby around Cargo and LLVM." },
    { name: "C++", level: "comfortable", detail: "Used for programming coursework at UTeM." },
    { name: "Java", level: "comfortable", detail: "Object-oriented programming at UTeM." },
    { name: "SQL & REST APIs", level: "comfortable", detail: "Designing relational database tables, writing SQL queries and working with REST APIs." }
  ];

  const SKILL_LEVEL_LABELS = {
    strong: "Strong",
    comfortable: "Comfortable",
    learning: "Learning"
  };

  const FAQ_RESPONSES = {
    linux: {
      question: "How did you get into Linux?",
      answer: "I started with WSL on my first laptop around 2018. In 2019 I got a Raspberry Pi 3B+ to mess with self-hosting and Docker, then started dual-booting not long after. Later I dropped Windows completely and ended up on CachyOS with Labwc."
    },
    stack: {
      question: "What do you work with?",
      answer: "Linux and Bash are my strongest. I also have experience with Rust, C++, Java, SQL, REST APIs, Git, Docker, Oracle Cloud (Plex, Tailscale, Technitium DNS) and AWS web hosting."
    },
    servers: {
      question: "What servers have you hosted?",
      answer: "I started on a Raspberry Pi 3B+ in 2019 with Docker containers. Later I ran a Linux server on Oracle Cloud with Plex Media Server (for streaming music), Tailscale and Technitium DNS, and I've also used AWS for web hosting."
    },
    github: {
      question: "Where can I see your code?",
      answer: "Everything on this site is public at github.com/elseawhy — my top projects are lazy and krabby, plus my contributions to flyline."
    }
  };

  return {
    SITE_PAGES,
    PROFILE_INFO,
    PROJECTS,
    SKILLS,
    SKILL_LEVEL_LABELS,
    FAQ_RESPONSES
  };
})();
