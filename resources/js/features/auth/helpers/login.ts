export const LOGIN_CODE_LENGTH = 6;

export type LoginNotice = {
  sent: boolean;
  error: string | null;
  email: string | null;
};

export type CodeSubmission = {
  email: string;
  code: string;
};

export function getLoginNotice(
  flash: Record<string, unknown> | undefined,
): LoginNotice {
  const error =
    typeof flash?.error === "string" && flash.error.trim() !== ""
      ? flash.error
      : null;
  const email =
    typeof flash?.email === "string" && flash.email.trim() !== ""
      ? flash.email
      : null;

  return { sent: flash?.sent === true, error, email };
}

export function completeCodeSubmission(
  code: string,
  email: string | null,
): CodeSubmission | null {
  if (!email || code.length !== LOGIN_CODE_LENGTH || !/^\d+$/.test(code)) {
    return null;
  }

  return { email, code };
}
