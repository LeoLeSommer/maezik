import { ADD_WIDGET_OPTIONS } from "@/features/home/helpers/addWidget";

describe("ADD_WIDGET_OPTIONS", () => {
  it("offers text, link, video and YouTube widgets", () => {
    expect(ADD_WIDGET_OPTIONS.map((option) => option.type)).toEqual([
      "text",
      "link",
      "video",
      "youtube",
    ]);
  });

  it("provides a label and a hint for every option", () => {
    for (const option of ADD_WIDGET_OPTIONS) {
      expect(option.labelKey).not.toBe("");
      expect(option.hintKey).not.toBe("");
    }
  });
});
