import type { Panel } from "./settings";
import { setIcon } from "obsidian";

import { text } from "./text";
export interface Action {
  name: string;
  svg?: SVGElement | null;
  icon?: string;
  disabled?: boolean;
  run: (evt: MouseEvent) => void;
}
let dismiss: (() => void) | undefined;
export function dismissPanel() {
  dismiss?.();
}

export function dropdown(
  trigger: HTMLElement,
  bar: HTMLElement,
  actions: Action[],
  settings: Panel,
  keyboard: boolean,
  bottom?: number,
) {
  dismissPanel();
  const horizontal = settings.mode === "inline" || settings.mode === "scroll";
  const names = settings.mode !== "inline" && settings.names;
  const ribbon = bottom !== undefined;
  const doc = bar.doc,
    win = bar.win;
  const panel = doc.body.createDiv("mva-dropdown");
  panel.toggleClass("mva-icons", !names);
  panel.setCssProps({
    "--mva-size": settings.size + "px",
    "--mva-height": "100vh",
    "--mva-cols": String(settings.columns),
  });
  const list = panel.createDiv({
    cls: horizontal
      ? "mva-strip"
      : settings.mode === "grid"
        ? "mva-grid"
        : "mva-list",
    attr: {
      "aria-label": ribbon ? text.ribbon : text.more,
      focusgroup: horizontal ? "menu inline nomemory" : "menu nomemory",
    },
  });
  const fallback = !("focusGroup" in list);
  if (fallback) list.setAttribute("role", "menu");
  const abort = new AbortController();
  const opts = { capture: true, signal: abort.signal };
  const close = () => {
    if (dismiss === close) dismiss = undefined;
    abort.abort();
    panel.remove();
    trigger.setAttribute("aria-expanded", "false");
  };
  dismiss = close;
  const outside = (event: Event) => {
    const path = event.composedPath();
    if (!path.includes(panel) && !path.includes(trigger)) close();
  };
  const items: HTMLButtonElement[] = [];
  for (const action of actions) {
    const { name, svg } = action;
    const button = list.createEl("button", {
      type: "button",
      attr: { "aria-label": name },
    });
    if (fallback) button.setAttribute("role", "menuitem");
    button.disabled = action.disabled ?? false;
    const icon = button.createSpan({
      cls: "mva-icon",
      attr: { "aria-hidden": "true" },
    });

    if (svg) icon.appendChild(svg.cloneNode(true));
    else setIcon(icon, action.icon || "circle-dot");
    if (names) button.createSpan({ text: name });
    if (!button.disabled) items.push(button);
    button.addEventListener("click", (evt) => {
      close();
      action.run(evt);
    });
  }
  // 原生按钮不在网页中，使用标题栏底边。 Native buttons live outside the web view.
  const nextRow = list.children.item(
    settings.rows * (settings.mode === "grid" ? settings.columns : 1),
  );
  if (settings.rows && !horizontal && nextRow) {
    const height =
      nextRow.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (height > 0) panel.setCssProps({ "--mva-height": height + "px" });
  }
  if (ribbon) {
    const header = doc.querySelector(
      ".mod-root .workspace-leaf.mod-active .workspace-leaf-content > .view-header",
    );
    const top = header?.getBoundingClientRect().bottom;
    if (top && top > 0) panel.setCssProps({ "--mva-top": top + "px" });
    panel.addClass("mva-ribbon");
    panel.setCssProps({
      "--mva-bottom": Math.max(8, win.innerHeight - bottom) + "px",
    });
  } else
    panel.setCssProps({
      "--mva-top":
        Math.max(
          0,
          bar.parentElement?.getBoundingClientRect().bottom ??
            bar.getBoundingClientRect().bottom,
        ) + "px",
    });
  trigger.setAttribute("aria-expanded", "true");
  doc.addEventListener("pointerdown", outside, opts);
  doc.addEventListener("focusin", outside, opts);
  win.addEventListener("resize", close, opts);
  doc.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" || event.key === "Tab") {
        close();
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          trigger.focus();
        }
        return;
      }
      const prev = horizontal ? "ArrowLeft" : "ArrowUp",
        next = horizontal ? "ArrowRight" : "ArrowDown";
      const index = items.findIndex((b) => b === doc.activeElement);
      if (
        !items.length ||
        (!fallback && index >= 0) ||
        ![prev, next, "Home", "End"].includes(event.key)
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      const target =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? items.length - 1
            : index < 0
              ? 0
              : (index + (event.key === prev ? -1 : 1) + items.length) %
                items.length;
      items[target].focus();
    },
    opts,
  );
  if (keyboard) items[0]?.focus();
  return { panel, close };
}
