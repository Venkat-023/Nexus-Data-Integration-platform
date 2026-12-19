import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoginPage } from "../pages/LoginPage";

describe("LoginPage", () => {
  it("renders OAuth login options for Google and Microsoft Entra ID", () => {
    render(<LoginPage />);
    expect(screen.getByText("NEXUS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue with Google/i })).toHaveAttribute(
      "href",
      "/api/auth/login/google"
    );
    expect(screen.getByRole("link", { name: /Continue with Microsoft Entra ID/i })).toHaveAttribute(
      "href",
      "/api/auth/login/entra"
    );
  });
});
