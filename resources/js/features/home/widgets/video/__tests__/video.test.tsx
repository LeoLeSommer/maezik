import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  usePage: () => ({
    props: { auth: { user: null }, mediaBaseUrl: "https://media.example" },
  }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import VideoWidget from "@/features/home/widgets/video/VideoWidget";
import Providers from "@/shared/components/Providers";

function render(
  widget: { type: "video"; uri: string; loop?: boolean },
  editing = false,
): string {
  return renderToStaticMarkup(
    <Providers locale="en">
      <VideoWidget
        accessibilityLabel="Video"
        contentHeight={200}
        contentWidth={200}
        editing={editing}
        onChange={vi.fn()}
        placeholder=""
        size="2x2"
        widget={widget}
      />
    </Providers>,
  );
}

describe("VideoWidget", () => {
  it("hides native and custom controls by default", () => {
    const markup = render({
      type: "video",
      uri: "media:clip.mp4",
      loop: true,
    });

    expect(markup).toContain('loop=""');
    expect(markup).not.toContain(" controls=");
    expect(markup).toContain("Show controls");
    expect(markup).not.toContain(">Play<");
    expect(markup).not.toContain(">Pause<");
  });
});
