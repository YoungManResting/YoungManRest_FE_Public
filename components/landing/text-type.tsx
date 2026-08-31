"use client";

import { useEffect, useRef, useState } from "react";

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
  const [displayedText, setDisplayedText] = useState(text);
  const [characterIndex, setCharacterIndex] = useState(() => Array.from(text).length);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const completedRef = useRef(false);
  const animationStartedRef = useRef(false);

  useEffect(() => {
    if (!showCursor || !cursorRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cursorAnimation = cursorRef.current.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      {
        duration: cursorBlinkDuration * 1_000,
        direction: "alternate",
        easing: "ease-in-out",
        iterations: Infinity,
      },
    );

    return () => {
      cursorAnimation.cancel();
    };
  }, [cursorBlinkDuration, showCursor]);

  useEffect(() => {
    const characters = Array.from(text);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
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

    if (!animationStartedRef.current) {
      animationStartedRef.current = true;
      setDisplayedText("");
      setCharacterIndex(0);
      return;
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
    <h1 className={`inline-block ${className}`}>
      {displayedText.split("\n").map((line, index) => (
        <span key={`${line}-${index}`} className="whitespace-nowrap">
          {index > 0 && <br />}
          {line}
        </span>
      ))}
      {showCursor && (
        <span
          ref={cursorRef}
          className={`ml-[0.18em] inline-block ${cursorClassName}`}
        >
          {cursorCharacter}
        </span>
      )}
    </h1>
  );
}
