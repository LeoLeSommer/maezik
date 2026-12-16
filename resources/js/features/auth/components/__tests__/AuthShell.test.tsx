import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AuthShell from "@/features/auth/components/AuthShell";

describe("AuthShell", () => {
  it("renders the script title character by character and hides the split copy", () => {
    const markup = renderToStaticMarkup(
      <AuthShell description="Choose your page link" title="Votre histoire">
        <p>form</p>
      </AuthShell>,
    );

    expect(markup).toContain("font-script");
    expect(markup).toContain("sr-only");
    expect(markup).toContain("Votre histoire");
    expect(markup).toContain("auth-title-writing");
    expect(markup).toContain("auth-title-char");
    expect(markup).toContain("--auth-char-delay:0");
    expect(markup).toContain("--auth-title-end:");
    expect(markup).toContain("Choose your page link");
    expect(markup).toContain("form");
  });

  it("renders a back arrow when a back href is given", () => {
    const markup = renderToStaticMarkup(
      <AuthShell
        backHref="/login"
        backLabel="Back to sign in"
        title="Check your mailbox"
      >
        <p>form</p>
      </AuthShell>,
    );

    expect(markup).toContain('aria-label="Back to sign in"');
    expect(markup).toContain('href="/login"');
    expect(markup).toContain("auth-back");
  });

  it("does not render a back arrow without a back href", () => {
    const markup = renderToStaticMarkup(
      <AuthShell title="Connectez-vous">
        <p>form</p>
      </AuthShell>,
    );

    expect(markup).not.toContain("auth-back");
  });
});
