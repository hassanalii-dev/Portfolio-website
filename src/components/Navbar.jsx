import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Sun, Moon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const navLinks = [
  { label: "Home", href: "/", section: "home" },
  { label: "About", href: "/about", section: "about" },
  { label: "Education", href: "/education", section: "education" },
  { label: "Skills", href: "/skills", section: "skills" },
  { label: "Services", href: "/services", section: "services" },
  { label: "Projects", href: "/projects", section: "projects" },
  { label: "Contact", href: "/contact", section: "contact" },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DESKTOP_QUERY = "(min-width: 768px)";

function getInitialTheme() {
  if (typeof document === "undefined") return false;
  try {
    return (
      document.documentElement.dataset.theme === "light" ||
      localStorage.getItem("portfolio-theme") === "light"
    );
  } catch {
    return document.documentElement.dataset.theme === "light";
  }
}

function ThemeToggle({ isLight, onToggle, mobile = false }) {
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
      className={`group relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-all duration-300 ${
        mobile ? "h-11 w-11" : "h-10 w-10"
      } ${
        isLight
          ? "border-indigo-200 bg-white text-indigo-600 shadow-sm hover:border-purple-300 hover:bg-indigo-50"
          : "border-indigo-400/20 bg-[#080b1b] text-cyan-300 shadow-[0_0_16px_rgba(139,92,246,0.10)] hover:border-cyan-400/50 hover:bg-indigo-500/10 hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]"
      }`}
    >
      <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500/10 via-transparent to-cyan-400/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <Sun
        size={19}
        strokeWidth={1.8}
        className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLight ? "rotate-0 scale-100 opacity-100" : "-rotate-180 scale-50 opacity-0"
        }`}
      />
      <Moon
        size={19}
        strokeWidth={1.8}
        className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLight ? "rotate-180 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
        }`}
      />
    </button>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLight, setIsLight] = useState(getInitialTheme);
  const scrollFrameRef = useRef(0);
  const themeRef = useRef(isLight);

  // Navbar entrance animation.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Keep the document theme in sync only when its value actually changes.
  useEffect(() => {
    const root = document.documentElement;
    const theme = isLight ? "light" : "dark";
    themeRef.current = isLight;

    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    root.classList.toggle("light-mode", isLight);

    try {
      if (localStorage.getItem("portfolio-theme") !== theme) {
        localStorage.setItem("portfolio-theme", theme);
      }
    } catch {}

    window.dispatchEvent(
      new CustomEvent("portfolio-theme-change", { detail: { theme } })
    );
  }, [isLight]);

  // Listen for theme changes made by other components or directly on the root.
  useEffect(() => {
    const syncTheme = (theme) => {
      const nextIsLight = theme === "light";
      if (themeRef.current !== nextIsLight) {
        themeRef.current = nextIsLight;
        setIsLight(nextIsLight);
      }
    };

    const handleThemeEvent = (event) => {
      syncTheme(
        event.detail?.theme || document.documentElement.dataset.theme
      );
    };

    const observer = new MutationObserver(() => {
      syncTheme(document.documentElement.dataset.theme);
    });

    window.addEventListener("portfolio-theme-change", handleThemeEvent);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.removeEventListener("portfolio-theme-change", handleThemeEvent);
      observer.disconnect();
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLight((previous) => !previous);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleNavigation = useCallback(
    (link) => {
      closeMenu();
      const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (location.pathname !== link.href) {
        navigate(link.href);
        return;
      }

      const section = document.getElementById(link.section);
      if (section) {
        section.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    },
    [closeMenu, location.pathname, navigate]
  );

  // Batch scroll calculations to one animation frame.
  useEffect(() => {
    const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    let ticking = false;

    const updateScrollState = () => {
      scrollFrameRef.current = 0;
      setScrolled(window.scrollY > 24);

      if (location.pathname === "/") {
        const marker = 170;
        let current = "home";

        for (const link of navLinks) {
          const section = document.getElementById(link.section);
          if (section && section.getBoundingClientRect().top <= marker) {
            current = link.section;
          }
        }

        setActiveSection((previous) =>
          previous === current ? previous : current
        );
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      scrollFrameRef.current = window.requestAnimationFrame(updateScrollState);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (scrollFrameRef.current) {
        window.cancelAnimationFrame(scrollFrameRef.current);
        scrollFrameRef.current = 0;
      }
    };
  }, [location.pathname]);

  // Update active navigation and close the mobile menu on route changes.
  useEffect(() => {
    const currentLink = navLinks.find(
      (link) => link.href === location.pathname
    );
    setActiveSection(currentLink?.section || "home");
    closeMenu();
  }, [location.pathname, closeMenu]);

  // Close the menu with Escape or when the desktop breakpoint is reached.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    const desktopMedia = window.matchMedia(DESKTOP_QUERY);
    const handleDesktopChange = (event) => {
      if (event.matches) closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopMedia.addEventListener?.("change", handleDesktopChange);
    // Fallback for older browsers that only support addListener.
    if (!desktopMedia.addEventListener) {
      desktopMedia.addListener(handleDesktopChange);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      desktopMedia.removeEventListener?.("change", handleDesktopChange);
      if (!desktopMedia.removeEventListener) {
        desktopMedia.removeListener(handleDesktopChange);
      }
    };
  }, [closeMenu]);

  // Lock background scrolling while the mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mounted ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        } ${
          isLight
            ? scrolled
              ? "border-slate-200 bg-white/95 shadow-lg shadow-slate-200/40 backdrop-blur-2xl"
              : "border-slate-200/70 bg-white/80 backdrop-blur-xl"
            : scrolled
              ? "border-white/[0.09] bg-[#050816]/95 shadow-lg shadow-black/20 backdrop-blur-2xl"
              : "border-white/[0.05] bg-[#050816]/70 backdrop-blur-xl"
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent transition-opacity duration-700 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />

        <div className="mx-auto flex min-h-[76px] max-w-[1250px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleNavigation(navLinks[0])}
            aria-label="Hassan Ali home"
            className="group relative z-[60] flex min-w-0 shrink-0 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span className="flex min-w-0 flex-col justify-center leading-none">
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-[23px] font-bold tracking-tight text-transparent transition-all duration-500 group-hover:brightness-125 sm:text-[25px]">
                Hassan
              </span>
              <span
                className={`mt-[7px] whitespace-nowrap text-[8px] font-semibold uppercase tracking-[1.5px] transition-colors duration-300 sm:text-[9px] sm:tracking-[2px] ${
                  isLight ? "text-slate-500" : "text-slate-400"
                }`}
              >
                Freelancer &amp; Developer
              </span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 md:flex lg:gap-1"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.section;
              return (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleNavigation(link)}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative cursor-pointer whitespace-nowrap rounded-lg px-2 py-2.5 text-[12px] font-medium transition-all duration-300 lg:px-3 lg:text-[13px] ${
                    isActive
                      ? "text-cyan-500"
                      : isLight
                        ? "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span className="relative z-10 inline-block transition-transform duration-300 group-hover:-translate-y-0.5">
                    {link.label}
                  </span>
                  <span
                    className={`absolute inset-x-2 bottom-1 h-[2px] origin-center rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:inset-x-3 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
            <ThemeToggle isLight={isLight} onToggle={toggleTheme} />
            <button
              type="button"
              onClick={() => handleNavigation(navLinks[6])}
              className={`group inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 lg:px-4 ${
                isLight
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 hover:shadow-lg hover:shadow-cyan-500/10"
                  : "border-indigo-400/25 bg-indigo-500/[0.08] text-indigo-200 hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-200 hover:shadow-lg hover:shadow-cyan-500/10"
              }`}
            >
              Let's Talk
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </button>
          </div>

          {/* Mobile Actions */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <ThemeToggle isLight={isLight} onToggle={toggleTheme} mobile />
            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              className={`relative z-[60] flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-300 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isLight
                  ? "border-slate-300 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50"
                  : "border-white/10 bg-white/[0.04] text-white hover:border-cyan-400/40 hover:bg-indigo-500/10"
              }`}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[7px] rotate-0"
                  }`}
                />
                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current transition-all duration-300 ease-in-out ${
                    menuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  }`}
                />
                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[7px] rotate-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop */}
      <button
        type="button"
        onClick={closeMenu}
        tabIndex={menuOpen ? 0 : -1}
        aria-label="Close navigation menu"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-30 transition-[opacity,visibility,backdrop-filter] duration-700 ease-out md:hidden ${
          isLight ? "bg-slate-900/30" : "bg-black/60"
        } ${
          menuOpen
            ? "visible pointer-events-auto opacity-100 backdrop-blur-sm"
            : "invisible pointer-events-none opacity-0 backdrop-blur-0"
        } motion-reduce:transition-none`}
      />

      {/* Full Screen Mobile Navigation */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`fixed inset-x-0 top-[76px] bottom-0 z-40 overflow-y-auto overscroll-contain border-t shadow-2xl backdrop-blur-2xl md:hidden ${
          isLight
            ? "border-slate-200 bg-white shadow-slate-300/30"
            : "border-white/10 bg-[#080b19] shadow-black/40"
        } ${
          menuOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        } transform-gpu transition-[transform,opacity] duration-500 ease-in-out motion-reduce:transition-none`}
      >
        <div className="mx-auto flex min-h-full max-w-[500px] flex-col px-4 pb-8 pt-6 sm:px-6">
          <div className="space-y-0.1">
            {navLinks.map((link, index) => {
              const isActive = activeSection === link.section;
              return (
                <button
                  key={link.href}
                  type="button"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => handleNavigation(link)}
                  aria-current={isActive ? "page" : undefined}
                  style={{
                    transitionDelay: menuOpen ? `${150 + index * 65}ms` : "0ms",
                  }}
                  className={`group flex min-h-[50px] w-full items-center justify-between rounded-xl border px-5 py-1 text-left text-sm font-medium transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    menuOpen
                      ? "translate-y-0 opacity-100 scale-100"
                      : "-translate-y-5 opacity-0 scale-[0.98]"
                  } ${
                    isActive
                      ? isLight
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                        : "border-indigo-400/20 bg-indigo-500/10 text-cyan-300"
                      : isLight
                        ? "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 hover:text-indigo-600"
                        : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-300 ${
                        isActive
                          ? "scale-125 bg-cyan-400 shadow-[0_0_10px_rgba(103,232,249,0.7)]"
                          : isLight
                            ? "bg-slate-300 group-hover:bg-indigo-400"
                            : "bg-slate-700 group-hover:bg-indigo-400"
                      }`}
                    />
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      {link.label}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={17}
                    className={`transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 ${
                      isActive
                        ? "text-cyan-500"
                        : isLight
                          ? "text-slate-400 group-hover:text-indigo-500"
                          : "text-slate-600 group-hover:text-indigo-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => handleNavigation(navLinks[6])}
            style={{ transitionDelay: menuOpen ? "650ms" : "0ms" }}
            className={`group mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-500 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 active:scale-[0.98] ${
              menuOpen
                ? "translate-y-0 opacity-100 scale-100"
                : "-translate-y-5 opacity-0 scale-[0.98]"
            }`}
          >
            Let's Talk
            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </button>
          <div className="flex-1" />
        </div>
      </nav>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .theme-toggle { transition-duration: 0.01ms !important; }
        }
      `}</style>
    </>
  );
}
