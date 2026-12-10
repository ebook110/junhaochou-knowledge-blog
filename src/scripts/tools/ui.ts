/** Small DOM helpers shared by the tool pages. */

/** Buttons with data-copy="<selector>" copy that element's text and confirm briefly. */
export function bindCopyButtons(root: ParentNode = document) {
  root.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    const label = button.textContent ?? "复制";
    button.addEventListener("click", async () => {
      const source = document.querySelector<HTMLElement>(button.dataset.copy!);
      const text = source?.textContent ?? "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "已复制 ✓";
      } catch {
        button.textContent = "复制失败，请手动选择";
      }
      window.setTimeout(() => (button.textContent = label), 1600);
    });
  });
}

/** Reads a number from an input; returns NaN for empty or invalid input. */
export function readNumber(selector: string): number {
  const input = document.querySelector<HTMLInputElement>(selector);
  if (!input || input.value.trim() === "") return Number.NaN;
  return Number(input.value);
}

export function setText(selector: string, text: string, tone?: "gain" | "loss") {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) return;
  element.textContent = text;
  element.classList.toggle("is-gain", tone === "gain");
  element.classList.toggle("is-loss", tone === "loss");
}

/** Re-run `update` whenever any field inside the given container changes. */
export function watch(container: string, update: () => void) {
  const element = document.querySelector<HTMLElement>(container);
  element?.addEventListener("input", update);
  element?.addEventListener("change", update);
  update();
}

export const tone = (value: number) => (value > 0 ? "gain" : value < 0 ? "loss" : undefined);
