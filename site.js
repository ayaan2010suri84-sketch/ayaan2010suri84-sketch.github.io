(() => {
  const tabs = Array.from(document.querySelectorAll("[data-year-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-year-panel]"));
  const switcher = document.querySelector(".year-switch");
  const legacy = new Map([
    ["#project-system-override", "projects/system-override/"],
    ["#project-liftease", "projects/liftease/"],
    ["#project-quadrex", "projects/quadrex/"],
    ["#project-next-build", "projects/next-build/"],
    ["#project-rc-car", "#projects"]
  ]);

  function show(year) {
    for (const panel of panels) panel.hidden = panel.dataset.yearPanel !== year;
    for (const tab of tabs) {
      const selected = tab.dataset.yearTab === year;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
  }

  function readHash() {
    const hash = location.hash;
    if (legacy.has(hash)) {
      location.replace(legacy.get(hash));
      return;
    }
    const tab = tabs.find(candidate => candidate.hash === hash);
    if (tab) show(tab.dataset.yearTab);
  }

  switcher.setAttribute("role", "tablist");
  for (const [index, tab] of tabs.entries()) {
    const year = tab.dataset.yearTab;
    tab.id = "year-tab-" + year;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "robot-" + year);
    tab.addEventListener("click", () => show(year));
    tab.addEventListener("keydown", event => {
      const target = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const next = tabs[target];
      next.focus();
      show(next.dataset.yearTab);
      history.replaceState(null, "", next.hash);
    });
  }
  for (const panel of panels) {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "year-tab-" + panel.dataset.yearPanel);
    panel.tabIndex = 0;
  }
  show("2026");
  readHash();
  window.addEventListener("hashchange", readHash);
})();
