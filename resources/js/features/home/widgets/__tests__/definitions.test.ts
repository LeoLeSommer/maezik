import { describe, expect, it } from "vitest";

import {
  WIDGET_CATALOG,
  WIDGET_GROUPS,
} from "@/features/home/widgets/definitions";

describe("widget catalog groups", () => {
  it("covers every catalog widget exactly once in catalog order", () => {
    const grouped = WIDGET_GROUPS.flatMap((group) => group.types);

    expect(grouped).toEqual(
      WIDGET_CATALOG.map((definition) => definition.type),
    );
  });

  it("only expands the essentials group on the first menu screen", () => {
    const expanded = WIDGET_GROUPS.filter((group) => group.expanded);

    expect(expanded.map((group) => group.id)).toEqual(["essentials"]);
  });
});
