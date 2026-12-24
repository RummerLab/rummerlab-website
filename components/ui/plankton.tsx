"use client";

import React, { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import "./plankton.css";

interface PlanktonCoreProps {
  id: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  particleDensity?: number;
  className?: string;
  particleColor?: string;
  interactionRadius?: number;
  repulsionStrength?: number;
}

interface ContentVisibilityAutoStateChangeEvent extends Event {
  skipped: boolean;
}

const parseHexRgb = (hexColor: string): [number, number, number] => {
  const normalized = hexColor.startsWith("#") ? hexColor.slice(1) : hexColor;
  if (normalized.length !== 6) {
    return [136, 204, 255];
  }
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return [136, 204, 255];
  }
  return [r, g, b];
};

const clampChannel = (value: number): number => Math.max(0, Math.min(255, value));

export const PlanktonCore = ({
  id,
  background = "transparent",
  minSize = 0.4,
  maxSize = 1.5,
  particleDensity = 100,
  className,
  particleColor = "#88CCFF",
  interactionRadius = 150,
  repulsionStrength = 1.2,
}: PlanktonCoreProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Array<Plankton>>([]);
  const animationRef = useRef<number | null>(null);
  const mouseRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });
  const timeRef = useRef<number>(0);

  // Main animation effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [baseR, baseG, baseB] = parseHexRgb(particleColor);
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isOffscreen = false;
    let isTabHidden = document.hidden;
    let prefersReducedMotion = reducedMotionQuery.matches;

    // Particles, edges and the mouse all work in CSS pixels. Only the drawing buffer
    // is scaled, so that edges stay crisp on high-resolution screens.
    let width = 0;
    let height = 0;
    let pixelRatioQuery: MediaQueryList | null = null;

    const updateCanvasSize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.max(1, Math.min(window.devicePixelRatio, 2));
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      // Sets the scale outright, so repeated resizes cannot compound it.
      ctx.setTransform(canvas.width / width || 1, 0, 0, canvas.height / height || 1, 0, 0);
    };

    const initParticles = () => {
      particles.current = [];
      const particleCount = Math.min(
        Math.floor((width * height) / 10000) * particleDensity,
        500,
      );

      for (let i = 0; i < particleCount; i++) {
        particles.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * (maxSize - minSize) + minSize,
          speedX: Math.random() * 0.3 - 0.15,
          speedY: Math.random() * 0.3 - 0.15,
          opacity: Math.random() * 0.5 + 0.5,
          wobbleSpeed: Math.random() * 0.02 + 0.01,
          wobbleAmount: Math.random() * 0.5 + 0.5,
          wobbleOffset: Math.random() * Math.PI * 2,
          hue: Math.random() * 40 - 20,
          flowOffset: Math.random() * Math.PI * 2,
          flowSpeed: Math.random() * 0.01 + 0.005,
          flowStrength: Math.random() * 0.3 + 0.1,
          directionChangeTime: Math.random() * 5000 + 3000,
          lastDirectionChange: 0,
        });
      }
    };

    const getFlowDirection = (x: number, y: number, time: number) => {
      const scale = 0.005;
      const angle = Math.sin(x * scale) * Math.cos(y * scale) * Math.PI * 2 + time * 0.15;
      return {
        x: Math.cos(angle) * 0.2,
        y: Math.sin(angle) * 0.2,
      };
    };

    const drawFrame = (timestamp: number, advance: boolean) => {
      if (advance) {
        timeRef.current += 0.01;
      }
      const time = timeRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const { x: mouseX, y: mouseY } = mouseRef.current;

      particles.current.forEach((particle, i) => {
        if (advance) {
          const wobble =
            Math.sin(time * 1000 * particle.wobbleSpeed + particle.wobbleOffset) *
            particle.wobbleAmount;
          const flow = getFlowDirection(particle.x, particle.y, time);

          if (timestamp - particle.lastDirectionChange > particle.directionChangeTime) {
            particle.speedX = Math.random() * 0.4 - 0.2;
            particle.speedY = Math.random() * 0.4 - 0.2;
            particle.lastDirectionChange = timestamp;
          }

          let mouseInfluence = false;
          if (mouseX !== null && mouseY !== null) {
            const dx = mouseX - particle.x;
            const dy = mouseY - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < interactionRadius) {
              mouseInfluence = true;
              const repulsionFactor = (1 - distance / interactionRadius) * repulsionStrength;
              const angle = Math.atan2(dy, dx);

              particle.x -= Math.cos(angle) * repulsionFactor;
              particle.y -= Math.sin(angle) * repulsionFactor;
              particle.speedX += (Math.random() - 0.5) * 0.2;
              particle.speedY += (Math.random() - 0.5) * 0.2;
            }
          }

          if (!mouseInfluence) {
            particle.x += flow.x * particle.flowStrength;
            particle.y += flow.y * particle.flowStrength;

            const sinOffset = Math.sin(time + particle.flowOffset) * 0.3;
            const cosOffset = Math.cos(time * 0.7 + particle.flowOffset) * 0.3;

            particle.x += sinOffset * 0.1;
            particle.y += cosOffset * 0.1;
          }

          particle.x += particle.speedX + wobble * 0.05;
          particle.y += particle.speedY;

          if (particle.x < 0) particle.x = width;
          if (particle.x > width) particle.x = 0;
          if (particle.y < 0) particle.y = height;
          if (particle.y > height) particle.y = 0;

          particle.speedX *= 0.98;
          particle.speedY *= 0.98;
        }

        ctx.beginPath();

        if (i % 3 === 0) {
          ctx.ellipse(
            particle.x,
            particle.y,
            particle.size * 1.5,
            particle.size * 0.8,
            Math.atan2(particle.speedY, particle.speedX),
            0,
            Math.PI * 2,
          );
        } else {
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        }

        const hueDelta = Math.round(particle.hue);
        const r = clampChannel(baseR + hueDelta);
        const g = clampChannel(baseG + hueDelta);
        const b = clampChannel(baseB + hueDelta);
        ctx.fillStyle = `rgb(${r} ${g} ${b} / ${particle.opacity})`;
        ctx.fill();
      });
    };

    const stopLoop = () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };

    const tick = (timestamp: number) => {
      if (isOffscreen || isTabHidden || prefersReducedMotion) {
        animationRef.current = null;
        return;
      }
      drawFrame(timestamp, true);
      animationRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isOffscreen || isTabHidden || prefersReducedMotion) {
        return;
      }
      if (animationRef.current === null) {
        animationRef.current = requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isOffscreen || isTabHidden || prefersReducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    };

    const handleResize = () => {
      updateCanvasSize();
      initParticles();
      if (prefersReducedMotion) {
        drawFrame(0, false);
      }
    };

    // Moving to another screen can change the pixel ratio without a resize event.
    // Redraw the same particles into a buffer of the new size.
    const handlePixelRatioChange = () => {
      updateCanvasSize();
      drawFrame(0, false);
      watchPixelRatio();
    };

    // A resolution query only reports leaving one ratio, so make a new one each time.
    const watchPixelRatio = () => {
      pixelRatioQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      pixelRatioQuery.addEventListener("change", handlePixelRatioChange, { once: true });
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawFrame(0, false);
      } else {
        startLoop();
      }
    };

    const supportsContentVisibility = "contentVisibility" in document.documentElement.style;
    let observer: IntersectionObserver | null = null;

    const handleContentVisibilityChange = (event: Event) => {
      const cvEvent = event as ContentVisibilityAutoStateChangeEvent;
      isOffscreen = Boolean(cvEvent.skipped);
      if (isOffscreen) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    if (supportsContentVisibility) {
      canvas.addEventListener("contentvisibilityautostatechange", handleContentVisibilityChange);
    } else if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            isOffscreen = !entry.isIntersecting;
            if (isOffscreen) {
              stopLoop();
            } else {
              startLoop();
            }
          }
        },
        { rootMargin: "200px" },
      );
      observer.observe(canvas);
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    updateCanvasSize();
    watchPixelRatio();
    initParticles();
    if (prefersReducedMotion) {
      drawFrame(0, false);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
      pixelRatioQuery?.removeEventListener("change", handlePixelRatioChange);
      if (supportsContentVisibility) {
        canvas.removeEventListener(
          "contentvisibilityautostatechange",
          handleContentVisibilityChange,
        );
      }
      observer?.disconnect();
    };
  }, [
    background,
    maxSize,
    minSize,
    particleColor,
    particleDensity,
    interactionRadius,
    repulsionStrength,
  ]);

  return (
    <canvas
      ref={canvasRef}
      id={id}
      aria-hidden="true"
      className={cn("plankton-canvas", className)}
    />
  );
};

interface Plankton {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  wobbleSpeed: number;
  wobbleAmount: number;
  wobbleOffset: number;
  hue: number;
  // Flow field properties
  flowOffset: number;
  flowSpeed: number;
  flowStrength: number;
  // Direction change properties
  directionChangeTime: number;
  lastDirectionChange: number;
}
