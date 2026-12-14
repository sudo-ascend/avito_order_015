(() => {
  "use strict";

  const storageKey = "sveden-accessibility-settings";
  const defaultSettings = {
    enabled: false,
    fontSize: 100,
    contrast: "standard",
    images: true
  };
  const settings = { ...defaultSettings };

  try {
    Object.assign(settings, JSON.parse(localStorage.getItem(storageKey)) || {});
  } catch (_) {
    // Стандартные настройки используются, если хранилище недоступно.
  }

  settings.enabled = settings.enabled === true;
  settings.fontSize = Math.min(200, Math.max(80, Number(settings.fontSize) || 100));
  settings.contrast = settings.contrast === "sepia" ? "blue" : settings.contrast;
  settings.contrast = ["standard", "dark", "blue"].includes(settings.contrast)
    ? settings.contrast
    : "standard";
  settings.images = settings.images !== false;

  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch (_) {
      // Панель продолжит работать в текущем сеансе.
    }
  };

  const apply = () => {
    const root = document.documentElement;
    root.classList.toggle("sveden-accessibility-enabled", settings.enabled);
    root.classList.toggle("sveden-contrast-dark", settings.enabled && settings.contrast === "dark");
    root.classList.toggle("sveden-contrast-blue", settings.enabled && settings.contrast === "blue");
    root.classList.toggle("sveden-images-hidden", settings.enabled && !settings.images);
    root.style.fontSize = settings.enabled ? `${settings.fontSize}%` : "";

    const toggle = document.querySelector("[data-accessibility-toggle]");
    const panel = document.querySelector("[data-accessibility-panel]");
    if (toggle) {
      toggle.textContent = settings.enabled ? "Обычная версия" : "Версия для слабовидящих";
      toggle.setAttribute("aria-pressed", String(settings.enabled));
      toggle.setAttribute("aria-expanded", String(settings.enabled));
    }
    if (panel) {
      panel.hidden = !settings.enabled;
      panel.classList.toggle("is-open", settings.enabled);
    }

    const sizeOutput = document.querySelector("[data-accessibility-font-size]");
    if (sizeOutput) sizeOutput.textContent = `${settings.fontSize}%`;

    document.querySelectorAll("[data-accessibility-setting]").forEach((button) => {
      const setting = button.dataset.accessibilitySetting;
      const value = button.dataset.accessibilityValue;
      button.setAttribute("aria-pressed", String(String(settings[setting]) === value));
    });

    document.querySelector("[data-accessibility-action='font-decrease']")?.toggleAttribute(
      "disabled",
      settings.fontSize <= 80
    );
    document.querySelector("[data-accessibility-action='font-increase']")?.toggleAttribute(
      "disabled",
      settings.fontSize >= 200
    );
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("[data-accessibility-toggle]")?.addEventListener("click", () => {
      settings.enabled = !settings.enabled;
      save();
      apply();
    });

    document.querySelectorAll("[data-accessibility-action]").forEach((button) => {
      button.addEventListener("click", () => {
        settings.fontSize += button.dataset.accessibilityAction === "font-increase" ? 10 : -10;
        settings.fontSize = Math.min(200, Math.max(80, settings.fontSize));
        save();
        apply();
      });
    });

    document.querySelectorAll("[data-accessibility-setting]").forEach((button) => {
      button.addEventListener("click", () => {
        const setting = button.dataset.accessibilitySetting;
        settings[setting] = button.dataset.accessibilityValue === "true"
          ? true
          : button.dataset.accessibilityValue === "false"
            ? false
            : button.dataset.accessibilityValue;
        save();
        apply();
      });
    });

    apply();
  });
})();
