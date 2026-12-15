import { describe, expect, it } from "vitest";

import { canEditPage } from "@/features/home/helpers/editAccess";

const owner = { id: 1, email: "owner@example.com", name: "Owner" };
const visitor = { id: 2, email: "visitor@example.com", name: "Visitor" };

describe("canEditPage", () => {
  it("allows the signed-in owner to edit", () => {
    expect(canEditPage(owner, owner.id)).toBe(true);
  });

  it("rejects guests on an owned page", () => {
    expect(canEditPage(null, owner.id)).toBe(false);
  });

  it("rejects a signed-in non-owner", () => {
    expect(canEditPage(visitor, owner.id)).toBe(false);
  });

  it("rejects everyone on an orphan page", () => {
    expect(canEditPage(owner, null)).toBe(false);
  });
});
