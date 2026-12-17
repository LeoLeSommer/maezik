import { describe, expect, it, vi } from "vitest";

import {
  openPortal,
  startCheckout,
} from "@/features/premium/helpers/premiumApi";

describe("premiumApi", () => {
  it("posts the interval to checkout and returns the redirect url", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ url: "https://checkout.stripe.com/cs_test" }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(startCheckout("annual")).resolves.toBe(
      "https://checkout.stripe.com/cs_test",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/premium/checkout",
      expect.objectContaining({
        body: JSON.stringify({ interval: "annual" }),
        method: "POST",
      }),
    );

    vi.unstubAllGlobals();
  });

  it("opens the billing portal and returns the redirect url", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ url: "https://billing.stripe.com/p/test" }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(openPortal()).resolves.toBe(
      "https://billing.stripe.com/p/test",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/premium/portal",
      expect.objectContaining({ method: "POST" }),
    );

    vi.unstubAllGlobals();
  });

  it("returns null when billing is unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "billing_unconfigured" }), {
          status: 503,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    await expect(startCheckout("monthly")).resolves.toBeNull();
    await expect(openPortal()).resolves.toBeNull();

    vi.unstubAllGlobals();
  });
});
