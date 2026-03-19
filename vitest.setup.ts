import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// Reset dark mode state between tests
afterEach(() => {
  document.documentElement.classList.remove("dark");
  localStorage.removeItem("theme");
});

// Mock pointer capture methods for jsdom (needed by Radix UI Select)
if (typeof Element !== "undefined") {
  Element.prototype.hasPointerCapture = Element.prototype.hasPointerCapture || (() => false);
  Element.prototype.setPointerCapture = Element.prototype.setPointerCapture || (() => {});
  Element.prototype.releasePointerCapture = Element.prototype.releasePointerCapture || (() => {});
}

// Mock scrollIntoView for jsdom
if (typeof Element !== "undefined") {
  Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});
}
