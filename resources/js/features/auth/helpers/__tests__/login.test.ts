import {
  completeCodeSubmission,
  getLoginNotice,
} from "@/features/auth/helpers/login";

describe("getLoginNotice", () => {
  it("returns the form state when nothing is flashed", () => {
    expect(getLoginNotice(undefined)).toEqual({
      sent: false,
      error: null,
      email: null,
    });
    expect(getLoginNotice({})).toEqual({
      sent: false,
      error: null,
      email: null,
    });
  });

  it("returns the submitted state after the link was sent", () => {
    expect(getLoginNotice({ sent: true, email: "you@example.com" })).toEqual({
      sent: true,
      error: null,
      email: "you@example.com",
    });
  });

  it("returns the error state for an invalid or expired link", () => {
    expect(
      getLoginNotice({ error: "This sign-in link is invalid or has expired." }),
    ).toEqual({
      sent: false,
      error: "This sign-in link is invalid or has expired.",
      email: null,
    });
  });

  it("ignores blank or non-string error and email values", () => {
    expect(getLoginNotice({ error: "   " }).error).toBeNull();
    expect(getLoginNotice({ error: 42 }).error).toBeNull();
    expect(getLoginNotice({ email: "   " }).email).toBeNull();
    expect(getLoginNotice({ email: 42 }).email).toBeNull();
  });
});

describe("completeCodeSubmission", () => {
  it("submits automatically once six digits are entered", () => {
    expect(completeCodeSubmission("012345", "you@example.com")).toEqual({
      email: "you@example.com",
      code: "012345",
    });
  });

  it("waits until all six digits are present", () => {
    expect(completeCodeSubmission("01234", "you@example.com")).toBeNull();
    expect(completeCodeSubmission("", "you@example.com")).toBeNull();
  });

  it("rejects non-digit input and a missing email", () => {
    expect(completeCodeSubmission("01234a", "you@example.com")).toBeNull();
    expect(completeCodeSubmission("012345", null)).toBeNull();
  });
});
