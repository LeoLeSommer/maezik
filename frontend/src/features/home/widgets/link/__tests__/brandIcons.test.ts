import { getLinkBrand } from "@/features/home/widgets/link/brandIcons";

describe("getLinkBrand", () => {
  it("matches a plain host", () => {
    expect(getLinkBrand("https://github.com/vercel/next.js")).toBe("github");
  });

  it("matches a host with www", () => {
    expect(getLinkBrand("https://www.instagram.com/moazik")).toBe("instagram");
  });

  it("matches a subdomain", () => {
    expect(getLinkBrand("https://open.spotify.com/playlist/42")).toBe(
      "spotify",
    );
  });

  it("matches short link domains", () => {
    expect(getLinkBrand("https://youtu.be/abc")).toBe("youtube");
    expect(getLinkBrand("https://wa.me/33600000000")).toBe("whatsapp");
    expect(getLinkBrand("https://t.me/moazik")).toBe("telegram");
    expect(getLinkBrand("https://discord.gg/invite")).toBe("discord");
  });

  it("matches a url without a scheme", () => {
    expect(getLinkBrand("x.com/moazik")).toBe("x");
  });

  it("maps twitter.com to the x network", () => {
    expect(getLinkBrand("https://twitter.com/moazik")).toBe("x");
  });

  it("matches networks with a dotted id", () => {
    expect(getLinkBrand("https://bsky.app/profile/moazik")).toBe("bsky.app");
  });

  it("returns null for hosts without a default icon", () => {
    expect(getLinkBrand("https://notion.so/page")).toBeNull();
    expect(getLinkBrand("https://notyoutube.com")).toBeNull();
  });

  it("returns null when there is no host", () => {
    expect(getLinkBrand("mailto:hello@moazik.dev")).toBeNull();
    expect(getLinkBrand("   ")).toBeNull();
  });
});
