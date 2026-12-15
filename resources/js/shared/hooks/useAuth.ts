"use client";

import { usePage } from "@inertiajs/react";

export type AuthUser = {
  id: number;
  email: string;
  name: string;
};

export type AuthProps = {
  auth?: {
    user: AuthUser | null;
  };
};

function getAuthUser(props: AuthProps): AuthUser | null {
  return props.auth?.user ?? null;
}

export default function useAuth(): { user: AuthUser | null } {
  const page = usePage();
  const props = page.props as unknown as AuthProps;

  return { user: getAuthUser(props) };
}
