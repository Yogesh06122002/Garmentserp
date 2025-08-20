import { useEffect, RefObject } from "react";

export const useArrowKeyNavigation = (ref: RefObject<HTMLElement>) => {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;

      const focusableElements = Array.from(
        container.querySelectorAll<HTMLElement>(
          "button, [tabindex]:not([tabindex='-1'])"
        )
      );

      const currentIndex = focusableElements.indexOf(
        document.activeElement as HTMLElement
      );

      let nextIndex: number;
      if (e.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % focusableElements.length;
      } else {
        nextIndex =
          (currentIndex - 1 + focusableElements.length) %
          focusableElements.length;
      }

      focusableElements[nextIndex]?.focus();
      e.preventDefault();
    };

    container.addEventListener("keydown", handleKeyDown);

    // ✅ Focus first focusable element after render
    requestAnimationFrame(() => {
      const focusableElements = Array.from(
        container.querySelectorAll<HTMLElement>(
          "button, [tabindex]:not([tabindex='-1'])"
        )
      );
      focusableElements[0]?.focus(); // focus the first one
    });

    return () => {
      container.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref]);
};
