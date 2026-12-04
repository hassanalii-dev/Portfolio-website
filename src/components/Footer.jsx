
import React, { useEffect, useState } from "react";

export default function Footer() {
  const [isLight, setIsLight] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.theme === "light"
  );

  useEffect(() => {
    const root = document.documentElement;

    // Synchronize footer theme without unnecessary state updates.
    const updateTheme = (event) => {
      const eventTheme = event?.detail?.theme;

      const nextTheme =
        eventTheme || root.dataset.theme || "dark";

      const nextIsLight = nextTheme === "light";

      setIsLight((current) =>
        current === nextIsLight ? current : nextIsLight
      );
    };

    // Initial theme sync.
    updateTheme();

    // Listen for application theme changes.
    window.addEventListener("portfolio-theme-change", updateTheme);

    // Observe direct changes to the root theme attribute.
    let themeObserver = null;

    if (typeof MutationObserver !== "undefined") {
      themeObserver = new MutationObserver(() => {
        updateTheme();
      });

      themeObserver.observe(root, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }

    return () => {
      window.removeEventListener(
        "portfolio-theme-change",
        updateTheme
      );

      themeObserver?.disconnect();
    };
  }, []);

  return (
    <footer
      className={`border-t px-5 py-6 text-center transition-colors duration-300 ${
        isLight
          ? "border-slate-200 bg-slate-50"
          : "border-white/10 bg-[#080b14]"
      }`}
    >
      <p
        className={`text-sm transition-colors duration-300 ${
          isLight ? "text-slate-600" : "text-slate-400"
        }`}
      >
        © {new Date().getFullYear()} Hassan Ali. All Rights Reserved.
      </p>
    </footer>
  );
}
