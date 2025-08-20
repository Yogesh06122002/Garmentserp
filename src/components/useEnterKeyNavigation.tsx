import { useCallback } from "react";

const useEnterKeyNavigation = () => {
    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === "Enter") {
            const target = e.target as HTMLElement;

            // Allow default behavior for buttons
            if (target.tagName === "BUTTON") {
                return;
            }
            const isMUISelectTrigger =
                target.getAttribute("role") === "button" &&
                target.getAttribute("aria-haspopup") === "listbox";

            const isMUISelectOpen = document.querySelector('[role="listbox"]') !== null;

            if (isMUISelectTrigger && isMUISelectOpen) {
                return; // Let MUI handle dropdown navigation when open
            }
            e.preventDefault(); // Prevent default form submission

            // Get all focusable elements
            const form = e.currentTarget;
            const focusableElements = Array.from(
                form.querySelectorAll<HTMLElement>(
                    "input, select, textarea, button, [tabindex]:not([tabindex='-1'])"
                )
            ).filter(
                (el) =>
                    !el.hasAttribute("disabled") && // Exclude disabled elements
                    el.getAttribute("tabindex") !== "-1" // Exclude non-focusable elements
            );

            // Find the current focused element and move to the next one
            const currentIndex = focusableElements.indexOf(document.activeElement as HTMLElement);
            if (currentIndex >= 0 && currentIndex < focusableElements.length - 1) {
                focusableElements[currentIndex + 1].focus();
            }
        }
    }, []);

    return handleKeyDown;
};

export default useEnterKeyNavigation;   