export function pickFile(accept: string): Promise<File | null> {
  if (typeof document === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const input = document.createElement("input");
    let settled = false;

    input.type = "file";
    input.accept = accept;
    input.style.display = "none";

    const finish = (file: File | null) => {
      if (settled) {
        return;
      }

      settled = true;
      input.remove();
      resolve(file);
    };

    input.addEventListener("change", () => finish(input.files?.[0] ?? null), {
      once: true,
    });
    input.addEventListener("cancel", () => finish(null), { once: true });

    document.body.appendChild(input);
    input.click();
  });
}
