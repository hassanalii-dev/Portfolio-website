
import React, { useEffect, useRef, useState } from "react";

const LOADER_DURATION = 2800;
const EXIT_DURATION = 480;
const STAR_COUNT = 18;

const stars = Array.from({ length: STAR_COUNT }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 7) % 100}%`,
  top: `${(index * 53 + 11) % 100}%`,
  time: `${4 + (index % 4)}s`,
  delay: `${-(index % 6)}s`,
  opacity: 0.25 + (index % 4) * 0.15,
}));

const particles = [
  { className: "particle-one" },
  { className: "particle-two" },
  { className: "particle-three" },
  { className: "particle-four" },
  { className: "particle-five" },
  { className: "particle-six" },
];

export default function Loader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const [isLight, setIsLight] = useState(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.dataset.theme === "light";
  });

  const callbackRef = useRef(onComplete);
  const themeRef = useRef(isLight);

  useEffect(() => {
    callbackRef.current = onComplete;
  }, [onComplete]);

  // THEME SYNCHRONIZATION
  useEffect(() => {
    const root = document.documentElement;
    let observer = null;

    const syncTheme = () => {
      const nextTheme = root.dataset.theme === "light";

      if (themeRef.current === nextTheme) return;

      themeRef.current = nextTheme;
      setIsLight(nextTheme);
    };

    syncTheme();

    window.addEventListener(
      "portfolio-theme-change",
      syncTheme,
      { passive: true }
    );

    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(syncTheme);

      observer.observe(root, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }

    return () => {
      window.removeEventListener(
        "portfolio-theme-change",
        syncTheme
      );

      observer?.disconnect();
    };
  }, []);

  // LOADER PROGRESS
  useEffect(() => {
    let frameId = 0;
    let finishTimer = null;
    let previousProgress = -1;
    let completed = false;
    let cancelled = false;

    const startedAt = performance.now();

    const finishLoader = () => {
      if (completed || cancelled) return;

      completed = true;

      setProgress(100);
      setLeaving(true);

      finishTimer = window.setTimeout(() => {
        if (!cancelled) {
          callbackRef.current?.();
        }
      }, EXIT_DURATION);
    };

    const tick = (now) => {
      if (cancelled || completed) return;

      const elapsed = now - startedAt;
      const ratio = Math.min(elapsed / LOADER_DURATION, 1);

      const eased = 1 - Math.pow(1 - ratio, 2);

      const nextProgress = Math.min(
        100,
        Math.floor(eased * 100)
      );

      if (nextProgress !== previousProgress) {
        previousProgress = nextProgress;
        setProgress(nextProgress);
      }

      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      finishLoader();
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;

      cancelAnimationFrame(frameId);

      if (finishTimer !== null) {
        clearTimeout(finishTimer);
      }
    };
  }, []);

  return (
    <div
      className={`portal-loader ${
        leaving ? "portal-loader--exit" : ""
      }`}
      data-theme={isLight ? "light" : "dark"}
      role="status"
      aria-label="Welcome to my portfolio"
      aria-live="polite"
    >
      <style>{`
        .portal-loader {
          --purple: #a78bfa;
          --blue: #67e8f9;
          --pink: #e879f9;

          position: fixed;
          inset: 0;
          z-index: 99999;
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          height: 100dvh;
          overflow: hidden;
          isolation: isolate;

          color: #f8fafc;
          background: #04040a;

          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          opacity: 1;
          visibility: visible;
          pointer-events: auto;

          transition:
            opacity 480ms cubic-bezier(.22, 1, .36, 1),
            visibility 480ms ease;

          contain: paint;
        }

        .portal-loader *,
        .portal-loader *::before,
        .portal-loader *::after {
          box-sizing: border-box;
        }

        /* LIGHT THEME */

        .portal-loader[data-theme="light"] {
          --purple: #7c3aed;
          --blue: #0891b2;
          --pink: #c026d3;

          color: #0f172a;
          background: #f8fafc;
        }

        .portal-loader[data-theme="light"] .portal-backdrop {
          background:
            radial-gradient(
              ellipse at 50% 35%,
              rgba(139, 92, 246, .12),
              transparent 43%
            ),
            radial-gradient(
              ellipse at 15% 85%,
              rgba(8, 145, 178, .09),
              transparent 36%
            ),
            radial-gradient(
              ellipse at 90% 20%,
              rgba(124, 58, 237, .08),
              transparent 31%
            ),
            #f8fafc;
        }

        .portal-loader[data-theme="light"] .portal-star {
          background: #7c3aed;
          box-shadow: 0 0 7px rgba(124, 58, 237, .3);
        }

        .portal-loader[data-theme="light"] .portal-grid {
          opacity: .5;
          background-image:
            linear-gradient(
              rgba(8, 145, 178, .10) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(8, 145, 178, .10) 1px,
              transparent 1px
            );
        }

        .portal-loader[data-theme="light"] .portal-glow {
          opacity: .65;
        }

        .portal-loader[data-theme="light"] .portal-halo {
          opacity: .7;
        }

        .portal-loader[data-theme="light"] .portal-top-label {
          color: rgba(51, 65, 85, .78);
        }

        .portal-loader[data-theme="light"] .portal-heading-main {
          color: #0f172a;
          text-shadow: 0 0 22px rgba(124, 58, 237, .08);
        }

        .portal-loader[data-theme="light"] .portal-description {
          color: rgba(51, 65, 85, .82);
        }

        .portal-loader[data-theme="light"] .portal-progress-meta {
          color: rgba(51, 65, 85, .72);
        }

        .portal-loader[data-theme="light"] .portal-progress-number {
          color: #6d28d9;
        }

        .portal-loader[data-theme="light"] .portal-progress-track {
          background: rgba(15, 23, 42, .10);
        }

        .portal-loader[data-theme="light"] .portal-frame-inner {
          border-color: #f8fafc;
          background: #e2e8f0;
        }

        /* BACKGROUND */

        .portal-backdrop {
          position: absolute;
          inset: 0;
          z-index: -4;

          background:
            radial-gradient(
              ellipse at 50% 35%,
              rgba(88, 28, 135, .2),
              transparent 40%
            ),
            radial-gradient(
              ellipse at 15% 85%,
              rgba(8, 145, 178, .12),
              transparent 35%
            ),
            radial-gradient(
              ellipse at 90% 20%,
              rgba(124, 58, 237, .1),
              transparent 30%
            ),
            #04040a;
        }

        .portal-stars {
          position: absolute;
          inset: 0;
          z-index: -3;
          overflow: hidden;
          pointer-events: none;
        }

        .portal-star {
          position: absolute;
          width: 2px;
          height: 2px;
          border-radius: 50%;
          background: #d8d3ff;
          box-shadow: 0 0 7px rgba(167, 139, 250, .65);

          animation:
            starFloat var(--time, 5s) ease-in-out infinite;

          animation-delay: var(--delay, 0s);
          pointer-events: none;
          will-change: transform, opacity;
        }

        .portal-grid {
          position: absolute;
          z-index: -2;
          left: -35%;
          right: -35%;
          bottom: -35%;
          height: 75%;

          background-image:
            linear-gradient(
              rgba(103, 232, 249, .09) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(103, 232, 249, .09) 1px,
              transparent 1px
            );

          background-size: 48px 48px;

          transform: perspective(440px) rotateX(65deg);
          transform-origin: center top;

          -webkit-mask-image: linear-gradient(
            to bottom,
            transparent,
            black 22%,
            transparent 85%
          );

          mask-image: linear-gradient(
            to bottom,
            transparent,
            black 22%,
            transparent 85%
          );

          animation: gridTravel 14s linear infinite;
          pointer-events: none;
        }

        .portal-glow {
          position: absolute;
          top: 50%;
          left: 50%;

          width: min(85vw, 620px);
          aspect-ratio: 1;
          border-radius: 50%;

          background: radial-gradient(
            circle,
            rgba(124, 58, 237, .15),
            rgba(34, 211, 238, .045) 45%,
            transparent 70%
          );

          transform: translate(-50%, -50%);
          animation: glowBreath 6s ease-in-out infinite;
          pointer-events: none;
        }

        /* MAIN LAYOUT */

        .portal-layout {
          position: relative;
          z-index: 2;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          width: min(100% - 34px, 570px);
          max-height: 100%;
          padding: 22px 0 28px;

          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;

          text-align: center;

          animation:
            layoutEnter 650ms cubic-bezier(.16, 1, .3, 1) both;

          scrollbar-width: none;
        }

        .portal-layout::-webkit-scrollbar {
          display: none;
        }

        .portal-top-label {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;

          margin-bottom: 4px;

          color: rgba(226, 232, 255, .66);
          font-size: 9px;
          font-weight: 650;
          letter-spacing: .27em;
          text-transform: uppercase;
        }

        /* 3D PORTAL */

        .portal-scene {
          position: relative;
          display: grid;
          place-items: center;

          width: min(76vw, 36vh, 330px);
          min-width: 205px;
          aspect-ratio: 1;

          margin: 0 0 2px;

          perspective: 900px;
          transform-style: preserve-3d;
        }

        .portal-halo {
          position: absolute;
          width: 75%;
          aspect-ratio: 1;
          border-radius: 50%;

          background: radial-gradient(
            circle,
            rgba(124, 58, 237, .25),
            rgba(34, 211, 238, .07) 52%,
            transparent 72%
          );

          animation: haloPulse 5s ease-in-out infinite;
        }

        .portal-ring {
          position: absolute;
          top: 50%;
          left: 50%;

          border: 1px solid transparent;
          border-radius: 50%;

          transform-style: preserve-3d;
          pointer-events: none;
        }

        .portal-ring--back {
          width: 74%;
          height: 91%;

          border-left-color: rgba(103, 232, 249, .65);
          border-right-color: rgba(167, 139, 250, .5);

          box-shadow: 0 0 16px rgba(103, 232, 249, .05);

          transform:
            translate(-50%, -50%)
            rotateY(67deg)
            rotateX(12deg);

          animation: ringBack 14s linear infinite;
        }

        .portal-ring--middle {
          width: 92%;
          height: 92%;

          border-top-color: rgba(232, 121, 249, .8);
          border-bottom-color: rgba(103, 232, 249, .75);

          transform:
            translate(-50%, -50%)
            rotateX(68deg)
            rotateZ(-20deg);

          animation: ringMiddle 13s linear infinite;
        }

        .portal-ring--front {
          width: 82%;
          height: 82%;

          border-top-color: rgba(103, 232, 249, .8);
          border-bottom-color: rgba(167, 139, 250, .8);

          transform:
            translate(-50%, -50%)
            rotateY(68deg)
            rotateX(17deg);

          animation: ringFront 11s linear infinite;
        }

        .portal-ring-light {
          position: absolute;
          top: 50%;
          left: 0;

          width: 6px;
          height: 6px;
          border-radius: 50%;

          background: var(--blue);

          box-shadow:
            0 0 10px var(--blue),
            0 0 22px rgba(103, 232, 249, .55);

          transform: translate(-50%, -50%);
        }

        .portal-ring-light--purple {
          left: auto;
          right: 0;

          background: var(--purple);

          box-shadow:
            0 0 10px var(--purple),
            0 0 22px rgba(167, 139, 250, .55);
        }

        /* PROFILE IMAGE */

        .portal-frame {
          position: relative;
          z-index: 3;

          display: grid;
          place-items: center;

          width: 47%;
          aspect-ratio: 1;
          padding: 5px;

          border-radius: 28%;

          background: linear-gradient(
            140deg,
            #67e8f9 0%,
            #8b5cf6 40%,
            #e879f9 70%,
            #67e8f9 100%
          );

          background-size: 220% 220%;

          box-shadow:
            0 0 0 1px rgba(255, 255, 255, .18),
            0 0 22px rgba(139, 92, 246, .32),
            0 0 48px rgba(103, 232, 249, .10);

          transform: translateZ(35px) rotate(-4deg);

          animation:
            frameFloat 5s ease-in-out infinite,
            frameGradient 8s ease-in-out infinite;
        }

        .portal-frame-inner {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;

          border: 3px solid #080811;
          border-radius: calc(28% - 2px);

          background: #11111e;
          isolation: isolate;
        }

        .portal-frame-inner img {
          display: block;
          width: 100%;
          height: 100%;

          object-fit: cover;
          object-position: center;

          transform: scale(1.035);
          filter: saturate(1.06) contrast(1.025);
        }

        .portal-frame-inner::after {
          content: "";
          position: absolute;
          inset: 0;

          background: linear-gradient(
            120deg,
            transparent 25%,
            rgba(255, 255, 255, .3) 46%,
            transparent 65%
          );

          transform: translateX(-130%);
          animation: frameShine 5s ease-in-out infinite;

          pointer-events: none;
        }

        /* CORNER DETAILS */

        .portal-corner {
          position: absolute;
          z-index: 4;

          width: 17px;
          height: 17px;

          border: 0 solid rgba(103, 232, 249, .8);
        }

        .portal-corner--tl {
          top: 7%;
          left: 8%;
          border-top-width: 1px;
          border-left-width: 1px;
        }

        .portal-corner--tr {
          top: 7%;
          right: 8%;
          border-top-width: 1px;
          border-right-width: 1px;
        }

        .portal-corner--bl {
          bottom: 7%;
          left: 8%;
          border-bottom-width: 1px;
          border-left-width: 1px;
        }

        .portal-corner--br {
          right: 8%;
          bottom: 7%;
          border-right-width: 1px;
          border-bottom-width: 1px;
        }

        /* PARTICLES */

        .portal-particle {
          position: absolute;

          width: 3px;
          height: 3px;
          border-radius: 50%;

          background: var(--purple);
          box-shadow: 0 0 9px var(--purple);

          animation: particleDrift 5s ease-in-out infinite;
        }

        .particle-one {
          top: 13%;
          left: 18%;
          animation-delay: -.5s;
        }

        .particle-two {
          top: 23%;
          right: 13%;
          background: var(--blue);
          box-shadow: 0 0 9px var(--blue);
          animation-delay: -1.4s;
        }

        .particle-three {
          right: 11%;
          bottom: 23%;
          animation-delay: -2.2s;
        }

        .particle-four {
          left: 14%;
          bottom: 18%;
          background: var(--blue);
          box-shadow: 0 0 9px var(--blue);
          animation-delay: -.8s;
        }

        .particle-five {
          top: 45%;
          left: 2%;
          animation-delay: -2.7s;
        }

        .particle-six {
          top: 60%;
          right: 2%;
          background: var(--blue);
          box-shadow: 0 0 9px var(--blue);
          animation-delay: -1.9s;
        }

        /* HEADING */

        .portal-heading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;

          margin: 0;

          font-size: clamp(28px, 6.8vw, 43px);
          font-weight: 850;
          line-height: 1.08;
          letter-spacing: -.06em;

          text-align: center;

          animation: textReveal 650ms 80ms both;
        }

        .portal-heading-main {
          color: #fff;
          text-shadow: 0 0 22px rgba(167, 139, 250, .1);
        }

        .portal-heading-gradient {
          display: block;
          padding: 0 2px 5px;

          background: linear-gradient(
            100deg,
            #c4b5fd,
            #a78bfa 35%,
            #67e8f9 73%,
            #e0fbff
          );

          background-size: 200% auto;

          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;

          animation: headingShimmer 8s linear infinite;
        }

        /* DESCRIPTION */

        .portal-description {
          max-width: 330px;
          margin: 10px 0 0;

          color: rgba(203, 213, 225, .68);

          font-size: 11px;
          line-height: 1.85;
          letter-spacing: .035em;

          animation: textReveal 650ms 140ms both;
        }

        /* PROGRESS */

        .portal-progress {
          width: min(100%, 300px);
          margin-top: 22px;

          animation: textReveal 650ms 200ms both;
        }

        .portal-progress-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;

          margin-bottom: 10px;

          color: rgba(203, 213, 225, .56);

          font-size: 9px;
          font-weight: 650;
          letter-spacing: .15em;
          text-transform: uppercase;
        }

        .portal-progress-number {
          color: #c4b5fd;
          font-variant-numeric: tabular-nums;
        }

        .portal-progress-track {
          position: relative;
          height: 3px;
          overflow: hidden;

          border-radius: 10px;
          background: rgba(255, 255, 255, .09);
        }

        .portal-progress-fill {
          position: relative;
          height: 100%;

          border-radius: inherit;

          background: linear-gradient(
            90deg,
            #8b5cf6,
            #c4b5fd 42%,
            #67e8f9
          );

          box-shadow: 0 0 10px rgba(139, 92, 246, .45);

          transition: width 70ms linear;
        }

        .portal-progress-fill::after {
          content: "";
          position: absolute;
          top: 0;
          right: 0;

          width: 22px;
          height: 100%;

          background: rgba(255, 255, 255, .75);
          opacity: .65;
        }

        /* EXIT */

        .portal-loader--exit {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .portal-loader--exit .portal-layout {
          animation: layoutExit 480ms cubic-bezier(.7, 0, .3, 1) both;
        }

        .portal-loader--exit .portal-scene {
          animation: sceneExit 480ms cubic-bezier(.7, 0, .3, 1) both;
        }

        /* KEYFRAMES */

        @keyframes starFloat {
          0%, 100% {
            opacity: .2;
            transform: translate3d(0, 0, 0) scale(.8);
          }

          50% {
            opacity: .85;
            transform: translate3d(0, -8px, 0) scale(1.2);
          }
        }

        @keyframes gridTravel {
          from {
            background-position: 0 0;
          }

          to {
            background-position: 0 96px;
          }
        }

        @keyframes glowBreath {
          0%, 100% {
            opacity: .55;
            transform: translate(-50%, -50%) scale(.95);
          }

          50% {
            opacity: .9;
            transform: translate(-50%, -50%) scale(1.04);
          }
        }

        @keyframes layoutEnter {
          from {
            opacity: 0;
            transform: translate3d(0, 12px, 0);
          }

          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes haloPulse {
          0%, 100% {
            opacity: .6;
            transform: scale(.94);
          }

          50% {
            opacity: 1;
            transform: scale(1.05);
          }
        }

        @keyframes ringBack {
          from {
            transform:
              translate(-50%, -50%)
              rotateY(67deg)
              rotateX(12deg)
              rotate(0deg);
          }

          to {
            transform:
              translate(-50%, -50%)
              rotateY(67deg)
              rotateX(12deg)
              rotate(360deg);
          }
        }

        @keyframes ringMiddle {
          from {
            transform:
              translate(-50%, -50%)
              rotateX(68deg)
              rotateZ(-20deg)
              rotate(0deg);
          }

          to {
            transform:
              translate(-50%, -50%)
              rotateX(68deg)
              rotateZ(-20deg)
              rotate(-360deg);
          }
        }

        @keyframes ringFront {
          from {
            transform:
              translate(-50%, -50%)
              rotateY(68deg)
              rotateX(17deg)
              rotate(0deg);
          }

          to {
            transform:
              translate(-50%, -50%)
              rotateY(68deg)
              rotateX(17deg)
              rotate(360deg);
          }
        }

        @keyframes frameFloat {
          0%, 100% {
            transform: translateY(0) translateZ(35px) rotate(-4deg);
          }

          50% {
            transform: translateY(-6px) translateZ(45px) rotate(2deg);
          }
        }

        @keyframes frameGradient {
          0%, 100% {
            background-position: 0% 50%;
          }

          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes frameShine {
          0%, 28% {
            transform: translateX(-130%);
          }

          58%, 100% {
            transform: translateX(130%);
          }
        }

        @keyframes particleDrift {
          0%, 100% {
            opacity: .25;
            transform: translate3d(0, 0, 0) scale(.8);
          }

          50% {
            opacity: .9;
            transform: translate3d(0, -8px, 0) scale(1.2);
          }
        }

        @keyframes textReveal {
          from {
            opacity: 0;
            transform: translate3d(0, 8px, 0);
          }

          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes headingShimmer {
          from {
            background-position: 0% center;
          }

          to {
            background-position: 200% center;
          }
        }

        @keyframes layoutExit {
          to {
            opacity: 0;
            transform: translate3d(0, -8px, 0) scale(.99);
          }
        }

        @keyframes sceneExit {
          to {
            opacity: 0;
            transform: scale(1.035);
          }
        }

        /* MOBILE */

        @media (max-width: 480px) {
          .portal-layout {
            width: calc(100% - 28px);
            padding-top: 16px;
            padding-bottom: 22px;
          }

          .portal-scene {
            width: min(75vw, 32vh, 270px);
            min-width: 190px;
          }

          .portal-heading {
            font-size: clamp(27px, 7.4vw, 35px);
          }

          .portal-description {
            max-width: 290px;
            font-size: 10px;
          }

          .portal-progress {
            width: min(100%, 260px);
            margin-top: 19px;
          }
        }

        /* SHORT SCREENS */

        @media (max-height: 650px) {
          .portal-layout {
            justify-content: flex-start;
            padding-top: 12px;
            padding-bottom: 16px;
          }

          .portal-top-label {
            margin-bottom: 0;
            font-size: 8px;
          }

          .portal-scene {
            width: min(54vw, 230px);
            min-width: 165px;
          }

          .portal-progress {
            margin-top: 14px;
          }

          .portal-description {
            margin-top: 7px;
          }
        }

        /* LOW-END / SMALL DEVICES */

        @media (max-width: 600px), (max-height: 600px) {
          .portal-ring--back {
            animation-duration: 20s;
          }

          .portal-ring--middle {
            animation-duration: 18s;
          }

          .portal-ring--front {
            animation-duration: 16s;
          }

          .portal-grid {
            opacity: .45;
            animation-duration: 22s;
          }

          .portal-glow {
            animation-duration: 8s;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .portal-loader *,
          .portal-loader *::before,
          .portal-loader *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* BACKGROUND */}
      <div className="portal-backdrop" />
      <div className="portal-glow" />
      <div className="portal-grid" />

      {/* STARS */}
      <div className="portal-stars" aria-hidden="true">
        {stars.map((star) => (
          <span
            key={star.id}
            className="portal-star"
            style={{
              left: star.left,
              top: star.top,
              "--time": star.time,
              "--delay": star.delay,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* MAIN CONTENT */}
      <main className="portal-layout">
        <div className="portal-top-label">
          <span>Entering My Digital World</span>
        </div>

        {/* PORTAL */}
        <div className="portal-scene">
          <div className="portal-halo" />

          <div className="portal-ring portal-ring--back">
            <span className="portal-ring-light" />
          </div>

          <div className="portal-ring portal-ring--middle">
            <span className="portal-ring-light portal-ring-light--purple" />
          </div>

          <div className="portal-ring portal-ring--front">
            <span className="portal-ring-light" />
          </div>

          <span className="portal-corner portal-corner--tl" />
          <span className="portal-corner portal-corner--tr" />
          <span className="portal-corner portal-corner--bl" />
          <span className="portal-corner portal-corner--br" />

          {particles.map((particle) => (
            <span
              key={particle.className}
              className={`portal-particle ${particle.className}`}
            />
          ))}

          {/* PROFILE IMAGE */}
          <div className="portal-frame">
            <div className="portal-frame-inner">
              <img
                src="/image%20copy.png"
                alt="Hassan Ali"
                draggable="false"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.opacity = "0";
                }}
              />
            </div>
          </div>
        </div>

        {/* HEADING */}
        <h1 className="portal-heading">
          <span className="portal-heading-main">
            WELCOME TO MY
          </span>

          <span className="portal-heading-gradient">
            PORTFOLIO
          </span>
        </h1>

        {/* DESCRIPTION */}
        <p className="portal-description">
          Turning ideas into digital experiences.
          <br />
          Explore my work in modern web development, creative design, and innovation.
        </p>

        {/* PROGRESS */}
        <div className="portal-progress">
          <div className="portal-progress-meta">
            <span>
              {progress < 100
                ? "Crafting Your Experience"
                : "Ready to Explore"}
            </span>

            <span className="portal-progress-number">
              {progress}%
            </span>
          </div>

          <div
            className="portal-progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="portal-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
