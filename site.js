(() => {
  // Keep project links from the first version of the site working.
  const legacyPages = new Map([
    ["#project-system-override", "system-override"],
    ["#project-liftease", "liftease"],
    ["#project-quadrex", "quadrex"],
    ["#project-rc-car", "rc-car"],
    ["#project-next-build", "next-build"],
  ]);
  const tabs = Array.from(document.querySelectorAll("[data-year]"));
  const panels = Array.from(document.querySelectorAll("[data-generation]"));
  const reel = document.getElementById("reel");
  const views = document.querySelector(".view-switch");
  const viewButtons = views.querySelectorAll("button");
  views.hidden = false;

  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      for (const option of viewButtons) {
        const selected = option === button;
        option.setAttribute("aria-pressed", String(selected));
        document.getElementById(option.getAttribute("aria-controls")).hidden =
          !selected;
      }
    });
  }

  document.querySelector(".year-tabs").setAttribute("role", "tablist");
  for (const tab of tabs) {
    const year = tab.dataset.year;
    tab.id = "tab-" + year;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "robot-" + year);
  }
  for (const panel of panels) {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "tab-" + panel.dataset.generation);
    panel.tabIndex = 0;
  }

  function selectYear(year) {
    for (const tab of tabs) {
      const selected = tab.dataset.year === year;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels)
      panel.hidden = panel.dataset.generation !== year;
  }

  function markSection(hash) {
    for (const link of document.querySelectorAll("nav a")) {
      if (hash && link.hash === hash) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function followLink() {
    const project = legacyPages.get(location.hash);
    if (project) {
      location.replace("projects/" + project + "/");
      return;
    }
    const yearTab = tabs.find((tab) => tab.hash === location.hash);
    if (yearTab) {
      selectYear(yearTab.dataset.year);
      document.getElementById("robots").scrollIntoView();
    }
    const section = location.hash === "#plans" ? "#projects" : location.hash;
    markSection(yearTab ? "#robots" : section);
  }

  function activateTab(tab) {
    selectYear(tab.dataset.year);
    markSection("#robots");
    if (location.hash !== tab.hash) history.pushState(null, "", tab.hash);
  }

  function isPlainClick(event) {
    return (
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    );
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      activateTab(tab);
    });
    tab.addEventListener("keydown", (event) => {
      const endpoints = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(endpoints, event.key)) return;
      event.preventDefault();
      const next = tabs[endpoints[event.key]];
      next.focus();
      activateTab(next);
    });
  });
  document.querySelector("[data-watch]").addEventListener("click", (event) => {
    if (isPlainClick(event)) {
      reel.play().catch(() => {
        // The native controls also work when autoplay is disabled.
      });
    }
  });
  selectYear("2026");
  followLink();
  window.addEventListener("hashchange", followLink);
})();
