'use client';

import Image from 'next/image';
import { useId, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const REST_POSITION = 50;
const LABEL_CLASS =
  'absolute bottom-6 max-w-[45%] font-display text-3xl leading-none font-bold text-white sm:bottom-10 sm:text-5xl lg:text-7xl';

const clampPercentage = (value: number): number => Math.min(100, Math.max(0, value));

/**
 * "Healthy Sharks / Healthy Reefs": a shark photograph and the reef it depends on,
 * split by a divider. The divider follows the mouse, drags on touch, and takes arrow
 * keys through a real range input. Both labels are readable before anyone touches it.
 */
export function ReefReveal() {
  const frameRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [value, setValue] = useState(REST_POSITION);
  const prefersReducedMotion = useReducedMotion();
  const position = useSpring(REST_POSITION, { stiffness: 260, damping: 34 });
  const clipPath = useMotionTemplate`inset(0 0 0 ${position}%)`;
  const left = useTransform(position, (latest) => `${latest}%`);

  const moveTo = (next: number) => {
    const clamped = clampPercentage(next);
    setValue(Math.round(clamped));
    if (prefersReducedMotion) {
      position.jump(clamped);
      return;
    }
    position.set(clamped);
  };

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    if (!frame) return;
    if (event.pointerType !== 'mouse' && event.type === 'pointermove' && event.pressure === 0) return;
    const { left: frameLeft, width } = frame.getBoundingClientRect();
    moveTo(((event.clientX - frameLeft) / width) * 100);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') moveTo(REST_POSITION);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    moveTo(Number(event.target.value));
  };

  return (
    <div
      ref={frameRef}
      onPointerDown={handlePointer}
      onPointerMove={handlePointer}
      onPointerLeave={handlePointerLeave}
      className="relative h-[70svh] max-h-[46rem] min-h-[26rem] w-full cursor-ew-resize touch-pan-y overflow-hidden bg-gray-950 select-none"
    >
      <Image
        src="/images/gallery/adult-blacktip-shark-lagoon-french-polynesia-huertas.jpg"
        alt="Adult blacktip reef shark in a clear lagoon below green mountains"
        fill
        quality={85}
        sizes="100vw"
        draggable={false}
        className="object-cover object-[20%_60%] lg:object-[50%_60%]"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-gray-950/75 to-transparent" />
      <p className={`${LABEL_CLASS} left-4 sm:left-6 lg:left-8`}>Healthy Sharks</p>

      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <Image
          src="/images/gallery/healthy-reef-great-barrier-reef-rummer.jpg"
          alt="Healthy coral reef on the Great Barrier Reef"
          fill
          quality={85}
          sizes="100vw"
          draggable={false}
          className="object-cover object-[80%_50%] lg:object-center"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-gray-950/75 to-transparent" />
        <p className={`${LABEL_CLASS} right-4 text-right sm:right-6 lg:right-8`}>Healthy Reefs</p>
      </motion.div>

      <label htmlFor={inputId} className="sr-only">
        Compare healthy sharks with healthy reefs
      </label>
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={handleChange}
        aria-valuetext={`${100 - value}% reef, ${value}% shark`}
        className="peer sr-only"
      />
      <motion.div
        aria-hidden="true"
        style={{ left }}
        className="pointer-events-none absolute inset-y-0 -ml-px w-0.5 bg-white peer-focus-visible:[&>span]:outline-3 peer-focus-visible:[&>span]:outline-offset-3 peer-focus-visible:[&>span]:outline-white"
      >
        <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-950 shadow-card">
          <FiChevronLeft className="-mr-1 h-5 w-5" />
          <FiChevronRight className="-ml-1 h-5 w-5" />
        </span>
      </motion.div>
    </div>
  );
}
