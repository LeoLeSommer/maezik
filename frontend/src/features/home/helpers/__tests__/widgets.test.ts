import {
  createInitialWidgets,
  EMPTY_TEXT_WIDGET,
  getWidget,
  setWidgetText,
  trimWidgetTextEnds,
} from "@/features/home/helpers/widgets";

describe("createInitialWidgets", () => {
  it("maps every card id to a text widget", () => {
    expect(createInitialWidgets({ a: "Hello", b: "" })).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "" },
    });
  });

  it("returns an empty map for no texts", () => {
    expect(createInitialWidgets({})).toEqual({});
  });
});

describe("getWidget", () => {
  it("returns the widget stored for the card", () => {
    const widgets = createInitialWidgets({ a: "Hello" });

    expect(getWidget(widgets, "a")).toEqual({ type: "text", text: "Hello" });
  });

  it("falls back to the empty text widget", () => {
    expect(getWidget({}, "missing")).toBe(EMPTY_TEXT_WIDGET);
  });
});

describe("setWidgetText", () => {
  it("adds a widget for a new card", () => {
    expect(setWidgetText({}, "card-1", "Bonjour")).toEqual({
      "card-1": { type: "text", text: "Bonjour" },
    });
  });

  it("replaces the text without mutating the previous map", () => {
    const initial = createInitialWidgets({ a: "Old" });
    const next = setWidgetText(initial, "a", "New");

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({ type: "text", text: "New" });
    expect(initial.a).toEqual({ type: "text", text: "Old" });
  });

  it("returns the same map when the text is unchanged", () => {
    const initial = createInitialWidgets({ a: "Same" });

    expect(setWidgetText(initial, "a", "Same")).toBe(initial);
  });
});

describe("trimWidgetTextEnds", () => {
  it("removes trailing whitespace and newlines from every widget", () => {
    const widgets = createInitialWidgets({ a: "Hello\n\n", b: "World " });

    expect(trimWidgetTextEnds(widgets)).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "World" },
    });
  });

  it("returns the same map when nothing needs trimming", () => {
    const widgets = createInitialWidgets({ a: "Hello", b: "" });

    expect(trimWidgetTextEnds(widgets)).toBe(widgets);
  });
});
