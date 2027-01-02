/**
 * Component tests for src/components/Navbar.tsx
 *
 * Runs in jsdom (see the @jest-environment docblock below) so React Testing
 * Library can render the component and query the resulting DOM. The
 * next/navigation hook is mocked because Jest has no Next.js router
 * context; `mockPathname` stands in for the current route and is set per
 * test so the active-route highlighting is exercised for home and non-home
 * routes alike.
 *
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Navbar from "./Navbar";

let mockPathname = "/";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

beforeEach(() => {
  mockPathname = "/";
});

function renderNavbar() {
  return render(<Navbar />);
}

describe("Navbar", () => {
  it("renders links to the home, about, and contact routes", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  });

  it("exposes the navigation under an accessible name", () => {
    renderNavbar();

    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
  });

  it("marks the home route with aria-current when pathname is /", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Contact" })).not.toHaveAttribute("aria-current");
  });

  it("marks the About link with aria-current when pathname is /about", () => {
    mockPathname = "/about";
    renderNavbar();

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Contact" })).not.toHaveAttribute("aria-current");
  });
});
