export type LoginNotice = {
  sent: boolean;
  error: string | null;
};

export function getLoginNotice(
  flash: Record<string, unknown> | undefined,
): LoginNotice {
  const error =
    typeof flash?.error === "string" && flash.error.trim() !== ""
      ? flash.error
      : null;

  return { sent: flash?.sent === true, error };
}
