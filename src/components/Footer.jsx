import React, { useEffect, useState } from "react";

export default function Footer() {
  const [isLight, setIsLight] = useState(
    () => document.documentElement.dataset.theme === "light"
  );

  useEffect(() => {
    const root = document.documentElement;

    // Keep the footer synchronized with theme changes from the app.
    const updateTheme = () => {
      setIsLight(root.dataset.theme === "light");
    };

    updateTheme();

    const themeObserver = new MutationObserver(updateTheme);

    themeObserver.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      themeObserver.disconnect();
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
