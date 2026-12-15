import { slugPreviewUrl } from "@/features/auth/helpers/slug";

describe("slugPreviewUrl", () => {
  it("builds the page address from the base URL and slug", () => {
    expect(slugPreviewUrl("http://localhost:8000", "my-profile")).toBe(
      "http://localhost:8000/my-profile",
    );
  });

  it("trims the slug and strips leading slashes", () => {
    expect(slugPreviewUrl("https://maezik.app/", "  /lea  ")).toBe(
      "https://maezik.app/lea",
    );
  });

  it("keeps the address usable while the slug field is empty", () => {
    expect(slugPreviewUrl("https://maezik.app", "")).toBe(
      "https://maezik.app/",
    );
  });
});
