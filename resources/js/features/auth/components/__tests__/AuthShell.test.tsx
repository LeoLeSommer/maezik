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

  it("renders the title as plain text when animate is false", () => {
    const markup = renderToStaticMarkup(
      <AuthShell animate={false} title="Check your mailbox">
        <p>form</p>
      </AuthShell>,
    );

    expect(markup).toContain("Check your mailbox");
    expect(markup).toContain("font-script");
    expect(markup).not.toContain("auth-title-writing");
    expect(markup).not.toContain("auth-title-char");
    expect(markup).not.toContain("auth-reveal");
  });
});
