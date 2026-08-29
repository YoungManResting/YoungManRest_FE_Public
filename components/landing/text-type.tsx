"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";

import styles from "./text-type.module.css";

type TextTypeProps = {
  text: string;
  className?: string;
  cursorCharacter?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  initialDelay?: number;
  onComplete?: () => void;
  showCursor?: boolean;
  typingSpeed?: number;
};

/** A typed-text animation adapted from React Bits' Text Type component. */
export function TextType({
  text,
  className = "",
  cursorCharacter = "|",
  cursorClassName = "",
  cursorBlinkDuration = 0.5,
  initialDelay = 0,
  onComplete,
  showCursor = true,
  typingSpeed = 50,
}: TextTypeProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [characterIndex, setCharacterIndex] = useState(0);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!showCursor || !cursorRef.current) return;

    const cursorAnimation = gsap.to(cursorRef.current, {
      duration: cursorBlinkDuration,
      ease: "power2.inOut",
      opacity: 0,
      repeat: -1,
      yoyo: true,
    });

    return () => {
      cursorAnimation.kill();
    };
  }, [cursorBlinkDuration, showCursor]);

  useEffect(() => {
    const characters = Array.from(text);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      const frame = window.requestAnimationFrame(() => {
        setDisplayedText(text);
        setCharacterIndex(characters.length);
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      });

      return () => window.cancelAnimationFrame(frame);
    }

    if (characterIndex >= characters.length) {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
      return;
    }

    const delay = characterIndex === 0 ? initialDelay : typingSpeed;
    const timer = window.setTimeout(() => {
      setDisplayedText((current) => current + characters[characterIndex]);
      setCharacterIndex((current) => current + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [characterIndex, initialDelay, onComplete, text, typingSpeed]);

  return (
    <span className={`${styles.textType} ${className}`}>
      {displayedText}
      {showCursor && (
        <span ref={cursorRef} className={`${styles.cursor} ${cursorClassName}`}>
          {cursorCharacter}
        </span>
      )}
    </span>
  );
}
