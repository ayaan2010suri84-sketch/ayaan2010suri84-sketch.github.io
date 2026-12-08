(() => {
  const home = document.querySelector("[data-home]");
  const cases = [...document.querySelectorAll("[data-case]")];
  const tabs = [...document.querySelectorAll("[data-year]")];
  const panels = [...document.querySelectorAll("[data-generation]")];
  const video = document.getElementById("reel");
  const baseTitle = document.title;
  let activeYear = "2026";

  document.querySelector(".year-tabs").setAttribute("role", "tablist");
  for (const tab of tabs) {
    const year = tab.dataset.year;
    tab.id = `tab-${year}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `robot-${year}`);
  }
  for (const panel of panels) {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", `tab-${panel.dataset.generation}`);
    panel.tabIndex = 0;
  }

  function selectYear(year) {
    activeYear = year;
    for (const tab of tabs) {
      const selected = tab.dataset.year === year;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.generation !== year;
    });
  }

  function renderRoute(initial = false) {
    const id = location.hash.slice(1);
    const selectedCase = cases.find((project) => project.id === id);
    const selectedPanel = panels.find((panel) => panel.id === id);
    const wasInCase = home.hidden;
    home.hidden = Boolean(selectedCase);
    for (const project of cases) project.hidden = project !== selectedCase;
    selectYear(selectedPanel ? selectedPanel.dataset.generation : activeYear);
    const caseTitle = selectedCase?.querySelector("h2");
    document.title = caseTitle
      ? `${caseTitle.textContent.trim().replace(/\s+/g, " ").replace(/\.$/, "")} · Ayaan Suri`
      : baseTitle;
    const navSection = selectedCase
      ? "projects"
      : selectedPanel
        ? "robots"
        : id;
    for (const link of document.querySelectorAll("nav a")) {
      if (link.hash === `#${navSection}`)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    if (selectedCase) {
      video.pause();
      window.scrollTo(0, 0);
      caseTitle.setAttribute("aria-level", "1");
      caseTitle.focus({ preventScroll: true });
      return;
    }
    if (!id || id === "home") {
      if (!initial) window.scrollTo(0, 0);
      return;
    }
    const target = selectedPanel
      ? document.getElementById("robots")
      : document.getElementById(id);
    if (target) {
      target.scrollIntoView({ block: "start" });
      if (wasInCase || id === "main") {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  }

  function activateTab(tab) {
    selectYear(tab.dataset.year);
    if (location.hash !== tab.hash) {
      try {
        history.pushState(null, "", tab.hash);
      } catch {
        location.hash = tab.hash;
      }
    }
    document.querySelectorAll("nav a").forEach((link) => {
      if (link.hash === "#robots")
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      activateTab(tab);
    });
    tab.addEventListener("keydown", (event) => {
      let next;
      switch (event.key) {
        case "ArrowLeft":
          next = (index + tabs.length - 1) % tabs.length;
          break;
        case "ArrowRight":
          next = (index + 1) % tabs.length;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = tabs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      tabs[next].focus();
      activateTab(tabs[next]);
    });
  });
  document.querySelectorAll("[data-watch]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        video.play().catch(() => {
          /* Native controls remain available. */
        });
      }
    });
  });
  window.addEventListener("hashchange", () => renderRoute());
  renderRoute(true);
})();
