"use client";

import { usePage } from "@inertiajs/react";

export type PremiumSharedProps = {
  premium?: boolean;
};

export default function usePremium(): boolean {
  const page = usePage();
  const props = page.props as unknown as PremiumSharedProps;

  return props.premium === true;
}
