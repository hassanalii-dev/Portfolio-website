
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowUpRight,
  Sun,
  Moon,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

const navLinks = [
  { label: "Home", href: "/", section: "home" },
  { label: "About", href: "/about", section: "about" },
  { label: "Education", href: "/education", section: "education" },
  { label: "Skills", href: "/skills", section: "skills" },
  { label: "Services", href: "/services", section: "services" },
  { label: "Projects", href: "/projects", section: "projects" },
  { label: "Certificates", href: "/certificates", section: "certificates" },
  { label: "Contact", href: "/contact", section: "contact" },
];

const contactLink = navLinks.find(
  (link) => link.section === "contact"
);

const DESKTOP_QUERY = "(min-width: 768px)";
const MENU_DURATION = 450;
const SMOOTH_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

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

function subscribeMediaQuery(media, callback) {
  if (!media) return () => {};

  if (media.addEventListener) {
    media.addEventListener("change", callback);

    return () =>
      media.removeEventListener("change", callback);
  }

  media.addListener?.(callback);

  return () => media.removeListener?.(callback);
}

function ThemeToggle({
  isLight,
  onToggle,
  mobile = false,
}) {
  const label = isLight
    ? "Switch to dark mode"
    : "Switch to light mode";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
      className={`group relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-[background-color,border-color,color,box-shadow] duration-300 ${
        mobile ? "h-11 w-11" : "h-10 w-10"
      } ${
        isLight
          ? "border-indigo-200 bg-white text-indigo-600 shadow-sm hover:border-purple-300 hover:bg-indigo-50"
          : "border-indigo-400/20 bg-[#080b1b] text-cyan-300 shadow-[0_0_12px_rgba(139,92,246,0.08)] hover:border-cyan-400/50 hover:bg-indigo-500/10"
      }`}
    >
      <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500/10 via-transparent to-cyan-400/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <Sun
        size={19}
        strokeWidth={1.8}
        className={`absolute transition-[transform,opacity] duration-300 ${
          isLight
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-180 scale-50 opacity-0"
        }`}
      />

      <Moon
        size={19}
        strokeWidth={1.8}
        className={`absolute transition-[transform,opacity] duration-300 ${
          isLight
            ? "rotate-180 scale-50 opacity-0"
            : "rotate-0 scale-100 opacity-100"
        }`}
      />
    </button>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLight, setIsLight] = useState(getInitialTheme);
  const [reduceMotion, setReduceMotion] = useState(false);

  const menuOpenRef = useRef(false);
  const scrollFrameRef = useRef(0);
  const themeRef = useRef(isLight);
  const closeTimerRef = useRef(null);
  const openFrameRef = useRef(0);

  const reduceMotionRef = useRef(false);

  // Reduced motion preference.
  useEffect(() => {
    const media = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    );

    if (!media) return;

    const updateMotion = () => {
      reduceMotionRef.current = media.matches;
      setReduceMotion(media.matches);
    };

    updateMotion();

    return subscribeMediaQuery(media, updateMotion);
  }, []);

  // Navbar entrance.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  // Theme synchronization.
  useEffect(() => {
    const root = document.documentElement;
    const theme = isLight ? "light" : "dark";

    themeRef.current = isLight;

    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme;
    }

    root.classList.toggle("light-mode", isLight);

    try {
      if (localStorage.getItem("portfolio-theme") !== theme) {
        localStorage.setItem("portfolio-theme", theme);
      }
    } catch {}

    window.dispatchEvent(
      new CustomEvent("portfolio-theme-change", {
        detail: { theme },
      })
    );
  }, [isLight]);

  // Listen for theme changes from other components.
  useEffect(() => {
    const root = document.documentElement;

    const syncTheme = (theme) => {
      const nextIsLight = theme === "light";

      if (themeRef.current !== nextIsLight) {
        themeRef.current = nextIsLight;
        setIsLight(nextIsLight);
      }
    };

    const handleThemeEvent = (event) => {
      syncTheme(
        event?.detail?.theme || root.dataset.theme
      );
    };

    const observer =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            syncTheme(root.dataset.theme);
          })
        : null;

    window.addEventListener(
      "portfolio-theme-change",
      handleThemeEvent
    );

    observer?.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.removeEventListener(
        "portfolio-theme-change",
        handleThemeEvent
      );

      observer?.disconnect();
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLight((previous) => !previous);
  }, []);

  // Clear pending menu timers and animation frames.
  const clearMenuTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (openFrameRef.current) {
      cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = 0;
    }
  }, []);

  // Open mobile menu.
  const openMenu = useCallback(() => {
    clearMenuTimers();

    if (menuOpenRef.current) return;

    menuOpenRef.current = true;

    setMenuVisible(true);

    if (reduceMotionRef.current) {
      setMenuOpen(true);
      return;
    }

    openFrameRef.current = requestAnimationFrame(() => {
      openFrameRef.current = requestAnimationFrame(() => {
        setMenuOpen(true);
        openFrameRef.current = 0;
      });
    });
  }, [clearMenuTimers]);

  // Close mobile menu with reverse animation.
  const closeMenu = useCallback(() => {
    clearMenuTimers();

    if (!menuOpenRef.current) return;

    menuOpenRef.current = false;
    setMenuOpen(false);

    if (reduceMotionRef.current) {
      setMenuVisible(false);
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      setMenuVisible(false);
      closeTimerRef.current = null;
    }, MENU_DURATION);
  }, [clearMenuTimers]);

  // Cleanup timers.
  useEffect(() => {
    return () => {
      clearMenuTimers();
    };
  }, [clearMenuTimers]);

  // Navigation - React Router SPA navigation.
  const handleNavigation = useCallback(
    (link) => {
      closeMenu();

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
    [
      closeMenu,
      location.pathname,
      navigate,
      reduceMotion,
    ]
  );

  // Optimized scroll handling.
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      scrollFrameRef.current = 0;

      const nextScrolled = window.scrollY > 24;

      setScrolled((previous) =>
        previous === nextScrolled ? previous : nextScrolled
      );

      if (location.pathname === "/") {
        const marker = 170;
        let current = "home";

        for (const link of navLinks) {
          const section = document.getElementById(link.section);

          if (
            section &&
            section.getBoundingClientRect().top <= marker
          ) {
            current = link.section;
          }
        }

        setActiveSection((previous) =>
          previous === current ? previous : current
        );
      } else {
        const currentLink = navLinks.find(
          (link) => link.href === location.pathname
        );

        setActiveSection(currentLink?.section || "home");
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      scrollFrameRef.current = requestAnimationFrame(
        updateScrollState
      );
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (scrollFrameRef.current) {
        cancelAnimationFrame(scrollFrameRef.current);
        scrollFrameRef.current = 0;
      }
    };
  }, [location.pathname]);

  // Active link and route changes.
  useEffect(() => {
    const currentLink = navLinks.find(
      (link) => link.href === location.pathname
    );

    setActiveSection(currentLink?.section || "home");

    closeMenu();
  }, [location.pathname, closeMenu]);

  // Escape and desktop breakpoint.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    const desktopMedia = window.matchMedia?.(DESKTOP_QUERY);

    const handleDesktopChange = (event) => {
      if (event.matches) closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);

    const unsubscribe = subscribeMediaQuery(
      desktopMedia,
      handleDesktopChange
    );

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      unsubscribe();
    };
  }, [closeMenu]);

  // Prevent background scrolling while menu is open.
  useEffect(() => {
    if (!menuVisible) return undefined;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuVisible]);

  const curtainTransition = reduceMotion
    ? "none"
    : `transform ${MENU_DURATION}ms ${SMOOTH_EASING}, opacity ${MENU_DURATION}ms ease`;

  const itemTransition = reduceMotion
    ? "none"
    : "transform 350ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease";

  return (
    <>
      <style>
        {`
          @media (prefers-reduced-motion: reduce) {
            #mobile-navigation,
            #mobile-navigation-backdrop,
            #mobile-navigation button {
              transition-duration: 0.01ms !important;
              scroll-behavior: auto !important;
            }
          }

          @supports (height: 100dvh) {
            #mobile-navigation {
              max-height: calc(100dvh - 76px);
            }
          }

          #mobile-navigation {
            -webkit-overflow-scrolling: touch;
            transform-origin: top center;
            backface-visibility: hidden;
          }

          #mobile-navigation-backdrop {
            -webkit-tap-highlight-color: transparent;
          }
        `}
      </style>

      {/* Main Navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[transform,opacity,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mounted
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0"
        } ${
          isLight
            ? scrolled
              ? "border-slate-200 bg-white/95 shadow-lg shadow-slate-200/30 backdrop-blur-md"
              : "border-slate-200/70 bg-white/90 backdrop-blur-md"
            : scrolled
              ? "border-white/[0.09] bg-[#050816]/95 shadow-lg shadow-black/20 backdrop-blur-md"
              : "border-white/[0.05] bg-[#050816]/85 backdrop-blur-md"
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent transition-opacity duration-500 ${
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
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-[23px] font-bold tracking-tight text-transparent transition-[filter] duration-300 group-hover:brightness-125 sm:text-[25px]">
                Hassan
              </span>

              <span
                className={`mt-[7px] whitespace-nowrap text-[8px] font-semibold uppercase tracking-[1.5px] sm:text-[9px] sm:tracking-[2px] ${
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
                  key={link.section}
                  type="button"
                  onClick={() => handleNavigation(link)}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative cursor-pointer whitespace-nowrap rounded-lg px-2 py-2.5 text-[12px] font-medium transition-colors duration-200 lg:px-3 lg:text-[13px] ${
                    isActive
                      ? "text-cyan-500"
                      : isLight
                        ? "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span className="relative z-10 inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                    {link.label}
                  </span>

                  <span
                    className={`absolute inset-x-2 bottom-1 h-[2px] origin-center rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400 transition-transform duration-300 lg:inset-x-3 ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
            <ThemeToggle
              isLight={isLight}
              onToggle={toggleTheme}
            />

            <button
              type="button"
              onClick={() => handleNavigation(contactLink)}
              className={`group inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-300 ease-out hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 lg:px-4 ${
                isLight
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                  : "border-indigo-400/25 bg-indigo-500/[0.08] text-indigo-200 hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-200"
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
            <ThemeToggle
              isLight={isLight}
              onToggle={toggleTheme}
              mobile
            />

            {/* Hamburger Button */}
            <button
              type="button"
              onClick={() => {
                if (menuOpenRef.current) {
                  closeMenu();
                } else {
                  openMenu();
                }
              }}
              className={`relative z-[60] flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-[transform,background-color,border-color] duration-200 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isLight
                  ? "border-slate-300 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50"
                  : "border-white/10 bg-white/[0.04] text-white hover:border-cyan-400/40 hover:bg-indigo-500/10"
              }`}
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current ${
                    reduceMotion
                      ? ""
                      : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  } ${
                    menuOpen
                      ? "translate-y-0 rotate-45"
                      : "-translate-y-[7px] rotate-0"
                  }`}
                />

                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current ${
                    reduceMotion
                      ? ""
                      : "transition-[transform,opacity] duration-200 ease-out"
                  } ${
                    menuOpen
                      ? "scale-x-0 opacity-0"
                      : "scale-x-100 opacity-100"
                  }`}
                />

                <span
                  className={`absolute h-[2px] w-[22px] rounded-full bg-current ${
                    reduceMotion
                      ? ""
                      : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  } ${
                    menuOpen
                      ? "translate-y-0 -rotate-45"
                      : "translate-y-[7px] rotate-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop */}
      <button
        id="mobile-navigation-backdrop"
        type="button"
        onClick={closeMenu}
        tabIndex={menuVisible ? 0 : -1}
        aria-label="Close navigation menu"
        aria-hidden={!menuVisible}
        className={`fixed inset-0 z-30 bg-black/50 md:hidden ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        style={{
          transition: reduceMotion ? "none" : "opacity 350ms ease",
          backdropFilter: menuOpen ? "blur(2px)" : "none",
          WebkitBackdropFilter: menuOpen ? "blur(2px)" : "none",
        }}
      />

      {/* Mobile Curtain Navigation */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
        className={`fixed inset-x-0 top-[76px] z-40 max-h-[calc(100vh-76px)] w-full overflow-x-hidden overflow-y-auto overscroll-contain rounded-b-2xl border-t shadow-xl md:hidden ${
          isLight
            ? "border-slate-200 bg-white shadow-slate-300/30"
            : "border-white/10 bg-[#080b19] shadow-black/40"
        }`}
        style={{
          transform: menuOpen
            ? "translate3d(0, 0, 0)"
            : "translate3d(0, -100%, 0)",
          opacity: menuOpen ? 1 : 0,
          transition: curtainTransition,
          visibility: menuVisible ? "visible" : "hidden",
          pointerEvents: menuOpen ? "auto" : "none",
          willChange: menuVisible ? "transform, opacity" : "auto",
        }}
      >
        <div className="mx-auto flex w-full max-w-[500px] flex-col px-4 pb-6 pt-5 sm:px-6">
          {/* Navigation Links */}
          <div className="flex flex-col gap-1">
            {navLinks.map((link, index) => {
              const isActive = activeSection === link.section;

              return (
                <button
                  key={link.section}
                  type="button"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => handleNavigation(link)}
                  aria-current={isActive ? "page" : undefined}
                  className={`group flex min-h-[50px] w-full cursor-pointer items-center justify-between rounded-xl border px-5 py-1 text-left text-sm font-medium ${
                    menuOpen
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-0"
                  } ${
                    isActive
                      ? isLight
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                        : "border-indigo-400/20 bg-indigo-500/10 text-cyan-300"
                      : isLight
                        ? "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 hover:text-indigo-600"
                        : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
                  }`}
                  style={{
                    transition: itemTransition,
                    transitionDelay: reduceMotion
                      ? "0ms"
                      : menuOpen
                        ? `${60 + index * 30}ms`
                        : "0ms",
                  }}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive
                          ? "scale-125 bg-cyan-400 shadow-[0_0_8px_rgba(103,232,249,0.6)]"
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
                    className={`transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 ${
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

          {/* Let's Talk */}
          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => handleNavigation(contactLink)}
            className={`group mt-4 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] hover:shadow-xl active:scale-[0.98] ${
              menuOpen
                ? "translate-y-0 opacity-100"
                : "translate-y-3 opacity-0"
            }`}
            style={{
              transitionDelay: reduceMotion
                ? "0ms"
                : menuOpen
                  ? "270ms"
                  : "0ms",
            }}
          >
            Let's Talk

            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </button>
        </div>
      </nav>
    </>
  );
}
