export type LoginNotice = {
  sent: boolean;
  error: string | null;
  email: string | null;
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
