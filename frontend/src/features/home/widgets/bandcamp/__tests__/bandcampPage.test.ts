import { extractBandcampItemId } from "@/features/home/widgets/bandcamp/bandcampPage";

describe("extractBandcampItemId", () => {
  it("reads item_id from the page properties meta tag", () => {
    const html = `<html><head><meta name="bc-page-properties" content="{&quot;item_id&quot;:2267467465,&quot;item_type&quot;:&quot;a&quot;}"></head></html>`;

    expect(extractBandcampItemId(html)).toBe("2267467465");
  });

  it("supports a content attribute before the name", () => {
    const html = `<meta content='{&#34;item_id&#34;:42}' name='bc-page-properties'>`;

    expect(extractBandcampItemId(html)).toBe("42");
  });

  it("falls back to the raw inline JSON", () => {
    const html = `<script>window.data = {"item_id":123456789,"item_type":"t"};</script>`;

    expect(extractBandcampItemId(html)).toBe("123456789");
  });

  it.each([
    "",
    "<html><body>Client Challenge</body></html>",
    `<meta name="bc-page-properties" content="{&quot;item_type&quot;:&quot;a&quot;}">`,
    `<script>var item = {"item_id":"not-a-number"};</script>`,
  ])("returns an empty string for %p", (html) => {
    expect(extractBandcampItemId(html)).toBe("");
  });
});
