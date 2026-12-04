
import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { ArrowUp } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import Loader from "./components/Loader";
import LiveBackground from "./components/LiveBackground";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Education from "./components/Education";
import Skills from "./components/Skills";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";

const routeSections = {
  "/": "home",
  "/home": "home",
  "/about": "about",
  "/education": "education",
  "/skills": "skills",
  "/services": "services",
  "/projects": "projects",
  "/contact": "contact",
};

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const getScrollBehavior = () =>
  prefersReducedMotion() ? "auto" : "smooth";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const navigationFramesRef = useRef({
    first: 0,
    second: 0,
  });

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isLight, setIsLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });

  // Keep the theme synchronized with Navbar.
  useEffect(() => {
    const root = document.documentElement;

    const syncTheme = (theme) => {
      const nextIsLight = theme === "light";

      setIsLight((current) =>
        current === nextIsLight ? current : nextIsLight
      );
    };

    const handleThemeChange = (event) => {
      syncTheme(
        event.detail?.theme || root.dataset.theme
      );
    };

    let savedTheme = null;

    try {
      savedTheme = localStorage.getItem("portfolio-theme");
    } catch {
      // Theme storage may be unavailable.
    }

    const initialTheme =
      savedTheme || root.dataset.theme || "dark";

    root.dataset.theme = initialTheme;

    syncTheme(initialTheme);

    window.addEventListener(
      "portfolio-theme-change",
      handleThemeChange
    );

    return () => {
      window.removeEventListener(
        "portfolio-theme-change",
        handleThemeChange
      );
    };
  }, []);

  // Back-to-Top visibility, updated at most once per animation frame.
  useEffect(() => {
    let frameId = 0;
    let ticking = false;
    let active = true;

    const updateVisibility = () => {
      if (!active) return;

      const next = window.scrollY > 400;

      setShowBackToTop((current) =>
        current === next ? current : next
      );

      ticking = false;
      frameId = 0;
    };

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      frameId = window.requestAnimationFrame(
        updateVisibility
      );
    };

    updateVisibility();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      active = false;

      window.removeEventListener(
        "scroll",
        handleScroll
      );

      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: getScrollBehavior(),
    });
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setIsLoaded(true);
  }, []);

  // Navigate to a section using a clean URL without a hash.
  const navigateToSection = useCallback(
    (section) => {
      const normalizedSection = section.replace(
        /^\/+|\/+$/g,
        ""
      );

      const path =
        normalizedSection === "" ||
        normalizedSection === "home"
          ? "/"
          : `/${normalizedSection}`;

      // Cancel any previously scheduled navigation frames.
      const previousFrames = navigationFramesRef.current;

      if (previousFrames.first) {
        window.cancelAnimationFrame(previousFrames.first);
      }

      if (previousFrames.second) {
        window.cancelAnimationFrame(previousFrames.second);
      }

      navigationFramesRef.current = {
        first: 0,
        second: 0,
      };

      if (location.pathname !== path) {
        navigate(path);
      }

      let cancelled = false;

      const cancelNavigation = () => {
        cancelled = true;

        const frames = navigationFramesRef.current;

        if (frames.first) {
          window.cancelAnimationFrame(frames.first);
        }

        if (frames.second) {
          window.cancelAnimationFrame(frames.second);
        }

        navigationFramesRef.current = {
          first: 0,
          second: 0,
        };
      };

      navigationFramesRef.current.first =
        window.requestAnimationFrame(() => {
          if (cancelled) return;

          navigationFramesRef.current.first = 0;

          navigationFramesRef.current.second =
            window.requestAnimationFrame(() => {
              if (cancelled) return;

              navigationFramesRef.current.second = 0;

              const target = document.getElementById(
                normalizedSection || "home"
              );

              if (target) {
                target.scrollIntoView({
                  behavior: getScrollBehavior(),
                  block: "start",
                });
              } else {
                window.scrollTo({
                  top: 0,
                  behavior: "auto",
                });
              }
            });
        });

      return cancelNavigation;
    },
    [location.pathname, navigate]
  );

  // Clean up pending navigation frames when the component unmounts.
  useEffect(() => {
    return () => {
      const frames = navigationFramesRef.current;

      if (frames.first) {
        window.cancelAnimationFrame(frames.first);
      }

      if (frames.second) {
        window.cancelAnimationFrame(frames.second);
      }
    };
  }, []);

  // Handle direct URLs and browser Back/Forward navigation.
  useEffect(() => {
    const section = routeSections[location.pathname];

    if (!section) return;

    let cancelled = false;
    let attempts = 0;
    let timeoutId = null;

    const scrollToRoute = () => {
      if (cancelled) return;

      const target = document.getElementById(section);

      if (target) {
        target.scrollIntoView({
          behavior: "auto",
          block: "start",
        });

        return;
      }

      // Allow route content to mount before retrying.
      if (attempts < 20) {
        attempts += 1;

        timeoutId = window.setTimeout(
          scrollToRoute,
          50
        );
      }
    };

    if (section === "home") {
      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    } else {
      scrollToRoute();
    }

    return () => {
      cancelled = true;

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [location.pathname, isLoaded]);

  return (
    <>
      <style>{`
        html,
        body,
        #root {
          width: 100%;
          min-height: 100%;
          background-color: #080b14;
          overflow-x: clip;
        }

        html {
          scroll-behavior: smooth;
          scroll-padding-top: 80px;
        }

        body {
          margin: 0;
        }

        .portfolio-app {
          width: 100%;
          min-width: 0;
          overflow-x: clip;
        }

        .portfolio-page-content,
        .portfolio-page-content main,
        .portfolio-page-content footer {
          min-width: 0;
          max-width: 100%;
        }

        img,
        video,
        canvas {
          max-width: 100%;
        }

        .portfolio-shell {
          min-height: 100vh;
          min-height: 100dvh;
          background-color: #080b14;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .portfolio-shell--visible {
          visibility: visible;
          opacity: 1;
          pointer-events: auto;
          animation: portfolioShellReveal 400ms ease both;
        }

        @keyframes portfolioShellReveal {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .portfolio-page-content {
          opacity: 0;
          transform: translate3d(0, 15px, 0);
          filter: blur(2px);
          visibility: hidden;
          pointer-events: none;
        }

        .portfolio-page-content--visible {
          visibility: visible;
          pointer-events: auto;
          animation: portfolioPageReveal 500ms ease both;
        }

        @keyframes portfolioPageReveal {
          0% {
            opacity: 0;
            transform: translate3d(0, 15px, 0);
            filter: blur(2px);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
            filter: blur(0);
          }
        }

        .back-to-top {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translate3d(0, 10px, 0) scale(0.95);
          transition:
            opacity 200ms ease,
            transform 250ms ease,
            visibility 200ms ease;
        }

        .back-to-top--visible {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translate3d(0, 0, 0) scale(1);
        }

        @media (max-width: 640px) {
          html {
            scroll-padding-top: 68px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }

          .portfolio-shell,
          .portfolio-shell--visible,
          .portfolio-page-content,
          .portfolio-page-content--visible,
          .back-to-top {
            animation: none !important;
            transition: none !important;
            filter: none !important;
          }

          .portfolio-shell,
          .portfolio-shell--visible {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
          }

          .portfolio-page-content,
          .portfolio-page-content--visible {
            opacity: 1;
            transform: none;
            visibility: visible;
            pointer-events: auto;
          }

          .back-to-top {
            transform: none;
          }
        }
      `}</style>

      {!isLoaded && (
        <Loader onComplete={handleLoaderComplete} />
      )}

      <div
        data-theme={isLight ? "light" : "dark"}
        className={`
          portfolio-app
          portfolio-shell
          ${isLoaded ? "portfolio-shell--visible" : ""}
          relative isolate min-h-screen overflow-x-clip
          selection:bg-indigo-500 selection:text-white
          transition-colors duration-300
          ${
            isLight
              ? "bg-slate-50 text-slate-900"
              : "bg-[#080b14] text-slate-100"
          }
        `}
      >
        {/* Animated background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
        >
          <LiveBackground />
        </div>

        {/* Navbar */}
        <div className="relative z-50">
          <Navbar />
        </div>

        {/* All sections remain on the same page */}
        <div
          className={`
            portfolio-page-content
            relative z-10
            ${isLoaded ? "portfolio-page-content--visible" : ""}
          `}
        >
          <main>
            <section id="home" className="scroll-mt-20">
              <Hero pageReady={isLoaded} />
            </section>

            <section id="about" className="scroll-mt-20">
              <About />
            </section>

            <section id="education" className="scroll-mt-20">
              <Education />
            </section>

            <section id="skills" className="scroll-mt-20">
              <Skills />
            </section>

            <section id="services" className="scroll-mt-20">
              <Services />
            </section>

            <section id="projects" className="scroll-mt-20">
              <Projects />
            </section>

            <section id="contact" className="scroll-mt-20">
              <Contact />
            </section>
          </main>

          <Footer />
        </div>

        {/* Back to top */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          title="Back to top"
          tabIndex={showBackToTop ? 0 : -1}
          className={`group fixed bottom-[90px] right-6 z-50 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 motion-reduce:transition-none ${
            isLight
              ? "border-slate-200 bg-white/90 text-indigo-700 shadow-lg shadow-slate-300/40 hover:border-indigo-400/50 hover:bg-indigo-600 hover:text-white hover:shadow-[0_8px_30px_-8px_rgba(99,102,241,0.45)] focus-visible:ring-offset-slate-50"
              : "border-white/10 bg-slate-900/85 text-white shadow-lg shadow-black/20 hover:border-indigo-400/50 hover:bg-indigo-600 hover:shadow-[0_8px_30px_-8px_rgba(99,102,241,0.65)] focus-visible:ring-offset-[#080b14]"
          } ${
            showBackToTop
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-4 scale-95 opacity-0"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 -translate-y-full bg-gradient-to-b from-violet-500/30 to-transparent transition-transform duration-300 group-hover:translate-y-0"
          />

          <ArrowUp
            size={19}
            strokeWidth={2}
            className="relative transition-transform duration-200 group-hover:-translate-y-0.5"
          />
        </button>

        <Chatbot />
      </div>
    </>
  );
}
