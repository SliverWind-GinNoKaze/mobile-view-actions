import type { Panel } from "./settings";
import { text } from "./text";
import { dropdown } from "./dropdown";
import { ItemView } from "obsidian";

// 可选的原生桥，旧版仅需 DOM。 Optional native bridge for newer mobile builds.
interface Button {
  el: HTMLElement;
  role?: string;
  hidden: boolean;
  setHidden(hidden: boolean): void;
}
interface Group {
  el: HTMLElement;
  buttons: Button[];
  setButtons(buttons: Button[]): void;
}

export function bindHeader(
  view: ItemView,
  bar: HTMLElement,
  panel: Panel,
  native: boolean,
) {
  const candidate = (view as ItemView & { headerButtons?: Group })
    .headerButtons;
  const group =
    candidate?.el === bar && Array.isArray(candidate.buttons)
      ? candidate
      : undefined;
  if (panel.mode === "inline" && !native) {
    bar.addClass("mva-scroll");
    return () => bar.removeClass("mva-scroll");
  }
  let popup: ReturnType<typeof dropdown> | undefined;
  const hidden = new Map<HTMLElement, Button | undefined>();
  let trigger: HTMLElement | undefined;
  function restore(el: HTMLElement) {
    el.removeClass("mva-extra");
    hidden.get(el)?.setHidden(false);
    hidden.delete(el);
  }
  function removeTrigger() {
    if (!trigger) return;
    popup?.close();
    trigger.remove();
    if (group?.setButtons)
      group.setButtons(group.buttons.filter((b) => b.el !== trigger));
    (
      view as ItemView & { _navActions?: { removeDetached(): void } }
    )._navActions?.removeDetached?.();
    trigger = undefined;
  }
  function open(evt: MouseEvent) {
    if (!trigger) return;
    if (popup?.panel.isConnected) {
      popup.close();
      return;
    }
    const actions = bar.findAll(":scope > .mva-extra").map((el) => ({
      name: (
        el.getAttribute("aria-label") ||
        el.title ||
        el.textContent ||
        text.more
      ).split("\n")[0],
      svg: el.querySelector("svg"),
      disabled: el.matches(":disabled,.is-disabled,[aria-disabled=true]"),
      run: () => {
        if (el.isConnected) el.click();
      },
    }));
    popup = dropdown(trigger, bar, actions, panel, !native && evt.detail === 0);
  }
  function update() {
    // 仅处理标题栏直接子项。 Never scan the editor or nested menus.
    const extras = bar
      .findAll(
        ":scope > .view-action, :scope > button, :scope > .clickable-icon",
      )
      .filter((el) => {
        if (el === trigger || el.matches(".mod-bookmark, .mod-view-mode"))
          return false;
        const button = group?.buttons.find((b) => b.el === el);
        if (
          button?.role ||
          el ===
            (view as ItemView & { moreOptionsButtonEl?: HTMLElement })
              .moreOptionsButtonEl ||
          (!group &&
            el.querySelector(".lucide-more-vertical,.lucide-ellipsis-vertical"))
        )
          return false;
        return (
          hidden.has(el) ||
          (!button?.hidden &&
            !el.hidden &&
            bar.win.getComputedStyle(el).display !== "none")
        );
      });
    for (const el of hidden.keys()) if (!extras.includes(el)) restore(el);
    for (const el of extras) {
      if (hidden.has(el)) continue;
      const b = group?.buttons.find((button) => button.el === el);
      const managed = native && b?.setHidden ? b : undefined;
      hidden.set(el, managed);
      managed?.setHidden(true);
      el.addClass("mva-extra");
    }
    if (!extras.length) removeTrigger();
    else if (trigger?.parentElement !== bar) {
      removeTrigger();
      trigger = view.addAction("chevrons-down", text.more, open);
      trigger.setAttribute("aria-haspopup", "menu");
      trigger.setAttribute("aria-expanded", "false");
    }
  }
  const observer = new MutationObserver(() => {
    popup?.close();
    update();
  });
  update();
  observer.observe(bar, { childList: true });
  return () => {
    observer.disconnect();
    removeTrigger();
    for (const el of hidden.keys()) restore(el);
  };
}
