/**
 * Unit tests for src/lib/utils.ts
 *
 * These tests are written in Jest style (describe/it/expect).
 * To run them, install Jest with TypeScript support:
 *
 *   npm install --save-dev jest @types/jest ts-jest
 *
 * Then update package.json:
 *   "test": "jest"
 *   "jest": { "preset": "ts-jest", "testEnvironment": "node" }
 *
 * And run: npm test
 */

import { formatRelativeDate, cn } from "./utils";

describe("formatRelativeDate", () => {
  it("returns 'just now' for future dates", () => {
    const future = new Date(Date.now() + 10000);
    expect(formatRelativeDate(future)).toBe("just now");
  });

  it("returns 'just now' for dates less than 1 minute ago", () => {
    const recent = new Date(Date.now() - 30000); // 30 seconds ago
    expect(formatRelativeDate(recent)).toBe("just now");
  });

  it("returns '1 minute ago' for exactly 1 minute", () => {
    const oneMinute = new Date(Date.now() - 60000);
    expect(formatRelativeDate(oneMinute)).toBe("1 minute ago");
  });

  it("returns 'N minutes ago' for less than an hour", () => {
    const thirtyMin = new Date(Date.now() - 30 * 60000);
    expect(formatRelativeDate(thirtyMin)).toBe("30 minutes ago");
  });

  it("returns '1 hour ago' for exactly 1 hour", () => {
    const oneHour = new Date(Date.now() - 3600000);
    expect(formatRelativeDate(oneHour)).toBe("1 hour ago");
  });

  it("returns 'N hours ago' for less than a day", () => {
    const threeHours = new Date(Date.now() - 3 * 3600000);
    expect(formatRelativeDate(threeHours)).toBe("3 hours ago");
  });

  it("returns '1 day ago' for exactly 1 day", () => {
    const oneDay = new Date(Date.now() - 86400000);
    expect(formatRelativeDate(oneDay)).toBe("1 day ago");
  });

  it("returns 'N days ago' for multiple days", () => {
    const fiveDays = new Date(Date.now() - 5 * 86400000);
    expect(formatRelativeDate(fiveDays)).toBe("5 days ago");
  });
});

describe("cn", () => {
  it("joins class names with a space", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });

  it("filters out falsy values", () => {
    expect(cn("px-4", false, undefined, null, "py-2")).toBe("px-4 py-2");
  });

  it("returns an empty string when all values are falsy", () => {
    expect(cn(false, undefined, null)).toBe("");
  });

  it("handles conditional class application", () => {
    const isActive = true;
    expect(cn("base", isActive && "active")).toBe("base active");
    expect(cn("base", !isActive && "active")).toBe("base");
  });
});
