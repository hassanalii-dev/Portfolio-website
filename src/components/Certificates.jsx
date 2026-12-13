
import React, { useEffect, useRef, useState } from "react";
import { Award, Sparkles } from "lucide-react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function Certificates() {
  const sectionRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isLight, setIsLight] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.theme === "light"
  );
  const [reduceMotion, setReduceMotion] = useState(false);

  // Theme synchronization
  useEffect(() => {
    const root = document.documentElement;

    const updateTheme = () => {
      const next = root.dataset.theme === "light";

      setIsLight((previous) =>
        previous === next ? previous : next
      );
    };

    updateTheme();

    const observer = new MutationObserver(updateTheme);

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  // Reduced motion preference
  useEffect(() => {
    if (!window.matchMedia) return;

    const media = window.matchMedia(REDUCED_MOTION_QUERY);

    const update = () => {
      setReduceMotion(media.matches);
    };

    update();

    if (media.addEventListener) {
      media.addEventListener("change", update);

      return () =>
        media.removeEventListener("change", update);
    }

    media.addListener?.(update);

    return () => media.removeListener?.(update);
  }, []);

  // Scroll reveal animation
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    if (
      reduceMotion ||
      !("IntersectionObserver" in window)
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [reduceMotion]);

  // Reveal animation styles
  const headingStyle = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible
      ? "translate3d(0, 0, 0)"
      : "translate3d(0, 22px, 0)",
    transition: reduceMotion
      ? "none"
      : "opacity 650ms cubic-bezier(0.22, 1, 0.36, 1), transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
    willChange: isVisible ? "auto" : "opacity, transform",
  };

  const cardStyle = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible
      ? "translate3d(0, 0, 0)"
      : "translate3d(0, 32px, 0)",
    transition: reduceMotion
      ? "none"
      : "opacity 800ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, transform 800ms cubic-bezier(0.22, 1, 0.36, 1) 140ms",
    willChange: isVisible ? "auto" : "opacity, transform",
  };

  return (
    <section
      ref={sectionRef}
      id="certificates"
      className="relative isolate overflow-hidden py-16 sm:py-20 md:py-24 lg:py-28"
    >
      {/* Background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-20 -z-10 h-72 w-72 rounded-full bg-indigo-600/[0.08] blur-[100px] sm:h-96 sm:w-96"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-72 w-72 rounded-full bg-cyan-500/[0.06] blur-[100px] sm:h-96 sm:w-96"
      />

      <div className="relative mx-auto w-full max-w-[1250px] px-5 sm:px-8">

        {/* Heading */}
        <div
          style={headingStyle}
          className="mx-auto mb-11 max-w-2xl text-center sm:mb-14 md:mb-16"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.07] px-3 py-2 text-[10px] font-semibold uppercase tracking-[2.5px] text-indigo-300 min-[420px]:px-4 sm:text-xs sm:tracking-[3px]">
            <Award size={15} />
            My Achievements
          </span>

          <h2
            className={`text-3xl font-bold tracking-tight min-[420px]:text-4xl sm:text-5xl lg:text-6xl ${
              isLight ? "text-slate-900" : "text-white"
            }`}
          >
            Certificates & Training
          </h2>

          <p
            className={`mx-auto mt-4 max-w-xl text-sm leading-7 sm:mt-5 sm:text-base sm:leading-8 ${
              isLight ? "text-slate-600" : "text-slate-400"
            }`}
          >
            A reflection of my learning journey, dedication, and continuous
            growth in the world of web development.
          </p>

          <div className="mx-auto mt-6 h-px w-20 rounded-full bg-gradient-to-r from-transparent via-indigo-400 to-transparent sm:mt-7 sm:w-24" />
        </div>

        {/* Coming Soon Card */}
        <div
          className="mx-auto max-w-[850px]"
          style={cardStyle}
        >
          <div
            className={`coming-soon-card group relative isolate min-w-0 overflow-hidden rounded-3xl border px-6 py-10 text-center shadow-xl backdrop-blur-xl sm:px-12 sm:py-14 md:px-16 md:py-16 ${
              isLight
                ? "border-slate-200 bg-white/85 shadow-slate-900/[0.06]"
                : "border-white/[0.09] bg-slate-900/50 shadow-black/10"
            }`}
          >
            {/* Subtle background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 -z-10 h-36 w-36 rounded-full bg-indigo-500/[0.08] blur-3xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-12 -z-10 h-36 w-36 rounded-full bg-cyan-500/[0.06] blur-3xl"
            />

            {/* Icon */}
            <div className="relative mx-auto mb-7 flex h-[82px] w-[82px] items-center justify-center sm:mb-8 sm:h-[94px] sm:w-[94px]">
              <div
                className={`relative flex h-full w-full items-center justify-center rounded-2xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-transform duration-300 group-hover:scale-105 ${
                  isLight
                    ? "border-slate-200 bg-slate-50"
                    : "border-white/[0.08] bg-white/[0.04]"
                }`}
              >
                <Award
                  size={42}
                  strokeWidth={1.5}
                  className="text-indigo-500 sm:h-12 sm:w-12"
                />
              </div>
            </div>

            {/* Status */}
            <div
              className={`mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 ${
                isLight
                  ? "border-indigo-200 bg-indigo-50"
                  : "border-indigo-400/20 bg-indigo-500/[0.08]"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-30" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-400" />
              </span>

              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-[10px] font-bold uppercase tracking-[2px] text-transparent sm:text-xs sm:tracking-[2.5px]">
                Coming Soon
              </span>
            </div>

            {/* Main text */}
            <h3
              className={`text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-4xl ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Something Great Is
              <span className="mt-1 block bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                on the Way.
              </span>
            </h3>

            <p
              className={`mx-auto mt-5 max-w-[570px] text-sm leading-7 sm:mt-6 sm:text-base sm:leading-8 ${
                isLight ? "text-slate-600" : "text-slate-400"
              }`}
            >
              A collection of achievements, professional training, and
              milestones that represent my journey as a developer is
              currently in the making.
            </p>

            <p
              className={`mx-auto mt-3 max-w-[520px] text-xs leading-6 sm:text-sm ${
                isLight ? "text-slate-500" : "text-slate-500"
              }`}
            >
              Every great journey is built one step at a time. More to share,
              more to achieve, and more exciting things ahead.
            </p>

            {/* Bottom separator */}
            <div className="mx-auto mt-8 flex max-w-[250px] items-center justify-center gap-3 sm:mt-9">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-indigo-400/40" />
              <Sparkles
                size={15}
                className="shrink-0 text-indigo-400"
              />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-400/40" />
            </div>
          </div>
        </div>
      </div>

      {/* Hover and reduced motion */}
      <style>{`
        #certificates .coming-soon-card {
          transition:
            transform 300ms ease,
            border-color 300ms ease,
            box-shadow 300ms ease;
        }

        @media (hover: hover) and (pointer: fine) {
          #certificates .coming-soon-card:hover {
            transform: translate3d(0, -2px, 0);
            border-color: rgba(129, 140, 248, 0.3);
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          #certificates .coming-soon-card,
          #certificates .coming-soon-card * {
            transition: none !important;
            animation: none !important;
          }

          #certificates .coming-soon-card,
          #certificates .coming-soon-card:hover {
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
}
