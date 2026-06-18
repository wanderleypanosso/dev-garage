import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { SiteHeader } from "@/components/site-header";

describe("SiteHeader", () => {
  it("renders the Dev Garage title linking to the home page", () => {
    render(<SiteHeader />);

    const link = screen.getByRole("link", { name: /dev garage/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/");
  });
});
