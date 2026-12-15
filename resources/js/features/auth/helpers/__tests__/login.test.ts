import { getLoginNotice } from "@/features/auth/helpers/login";

describe("getLoginNotice", () => {
  it("returns the form state when nothing is flashed", () => {
    expect(getLoginNotice(undefined)).toEqual({ sent: false, error: null });
    expect(getLoginNotice({})).toEqual({ sent: false, error: null });
  });

  it("returns the submitted state after the link was sent", () => {
    expect(getLoginNotice({ sent: true })).toEqual({
      sent: true,
      error: null,
    });
  });

  it("returns the error state for an invalid or expired link", () => {
    expect(
      getLoginNotice({ error: "This sign-in link is invalid or has expired." }),
    ).toEqual({
      sent: false,
      error: "This sign-in link is invalid or has expired.",
    });
  });

  it("ignores blank or non-string error values", () => {
    expect(getLoginNotice({ error: "   " }).error).toBeNull();
    expect(getLoginNotice({ error: 42 }).error).toBeNull();
  });
});
