import { describe, expect, it, vi } from "vitest";

import { patchPage } from "@/shared/page/pageApi";
import type { PageDocument } from "@/shared/page/types";

const document: PageDocument = {
  profile: { name: "", description: "" },
  theme: { themeId: "basic", mode: "light", tints: {} },
  layouts: { mobile: [], desktop: [] },
  widgets: {},
};

describe("patchPage", () => {
  it("reports an expired session on 401", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: "unauthenticated" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      patchPage("hello", { revision: 1, content: document }),
    ).resolves.toEqual({ status: "unauthenticated" });

    vi.unstubAllGlobals();
  });

  it("reports a forbidden response as an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "forbidden" }), {
          status: 403,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    await expect(
      patchPage("hello", { revision: 1, content: document }),
    ).rejects.toThrow("status 403");

    vi.unstubAllGlobals();
  });
});
