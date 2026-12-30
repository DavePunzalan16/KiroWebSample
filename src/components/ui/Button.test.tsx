/**
 * Component tests for src/components/ui/Button.tsx
 *
 * Runs in jsdom (see the @jest-environment docblock below) so React Testing
 * Library can render the component and query the resulting DOM. The suite
 * covers the variant class map, className merging through cn, spreading of
 * native button props, and the type="button" default.
 *
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Button from "./Button";

describe("Button", () => {
  it("applies the primary variant classes by default", () => {
    render(<Button>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("bg-blue-600");
    expect(button).not.toHaveClass("bg-gray-100");
  });

  it("applies the requested variant's classes", () => {
    render(<Button variant="secondary">Learn more</Button>);

    const button = screen.getByRole("button", { name: "Learn more" });
    expect(button).toHaveClass("bg-gray-100");
    expect(button).not.toHaveClass("bg-blue-600");
  });

  it("merges a caller-provided className with the base classes", () => {
    render(<Button className="mt-8">Get started</Button>);

    const button = screen.getByRole("button", { name: "Get started" });
    expect(button).toHaveClass("mt-8");
    expect(button).toHaveClass("px-4", "py-2", "rounded-md");
  });

  it("defaults type to button when no type is passed", () => {
    render(<Button>Skip</Button>);

    expect(screen.getByRole("button", { name: "Skip" })).toHaveAttribute("type", "button");
  });

  it("spreads native props such as type and onClick onto the button", () => {
    const handleClick = jest.fn();
    render(
      <Button type="submit" onClick={handleClick}>
        Submit
      </Button>
    );

    const button = screen.getByRole("button", { name: "Submit" });
    expect(button).toHaveAttribute("type", "submit");
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

