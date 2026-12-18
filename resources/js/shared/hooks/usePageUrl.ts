"use client";

import { usePage } from "@inertiajs/react";

export type PageUrlSharedProps = {
  pageUrl?: string;
};

export default function usePageUrl(): string {
  const page = usePage();
  const props = page.props as unknown as PageUrlSharedProps;

  return props.pageUrl ?? "";
}
