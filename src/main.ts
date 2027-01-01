import { Settings, parsePanel, Panel } from "./settings";
import { App, ItemView, Menu, Notice, Platform, Plugin } from "obsidian";
import { bindHeader } from "./header";

import { text } from "./text";
import { dropdown, dismissPanel } from "./dropdown";
interface RibbonItem {
  title: string;
  icon: string;
  hidden: boolean;
  callback: (event: MouseEvent) => void;
}
interface NativeBar {
  getNavbarButtons(
    group: unknown,
    icons: unknown,
    limit: number,
  ): { id: string }[];
  getNativeButton(id: string, button: unknown): { id: string };
  sources: Map<string, unknown>;
  requestPost(): void;
}

function openRibbon(
  app: App,
  panel: Panel,
  position?: { x: number; y: number },
) {
  const { doc, win } = app.workspace.rootSplit;
  if (doc.querySelector(".mva-ribbon")) {
    dismissPanel();
    return;
  }
  dismissPanel();
  const items = (app.workspace.leftRibbon as { items?: RibbonItem[] }).items;
  if (panel.mode !== "system" && Array.isArray(items)) {
    const actions = items
      .filter((i) => !i.hidden && typeof i.callback === "function")
      .map((i) => ({
        name: i.title,
        icon: i.icon,
        run: (evt: MouseEvent) => i.callback(evt),
      }));
    if (actions.length) {
      dropdown(
        doc.createElement("button"),
        doc.body,
        actions,
        panel,
        false,
        position?.y ?? win.innerHeight - 90,
      );
      return;
    }
  }
  const nav = (app as App & { mobileNavbar?: { createRibbonMenu?(): Menu } })
    .mobileNavbar;
  const menu = nav?.createRibbonMenu?.();
  if (!menu) {
    new Notice(text.unavailable);
    return;
  }
  menu.showAtPosition(
    position ?? { x: 16, y: app.workspace.rootSplit.win.innerHeight - 48 },
  );
}

function bindRibbon(app: App, settings: { ribbon: Panel }) {
  const chrome = (app as App & { nativeChrome?: NativeBar }).nativeChrome;
  if (
    !chrome ||
    typeof chrome.getNavbarButtons !== "function" ||
    typeof chrome.getNativeButton !== "function" ||
    typeof chrome.requestPost !== "function" ||
    !(chrome.sources instanceof Map)
  )
    return;
  const original = chrome.getNavbarButtons.bind(chrome);
  const own = Object.getOwnPropertyDescriptor(chrome, "getNavbarButtons");
  const id = "navbar:mva-ribbon";
  const button = {
    el: app.workspace.rootSplit.doc.createElement("button"),
    title: text.ribbon,
    icon: "lucide-menu",
    enabled: true,
    menu: {
      on: "tap",
      show: (pos: { x: number; y: number }) =>
        openRibbon(app, settings.ribbon, pos),
    },
    onClick: () => openRibbon(app, settings.ribbon),
  };
  // 为入口预留一个位置，其余按钮沿用原生溢出菜单。 Reserve one slot and let the host handle overflow.
  let active = true;
  const withRibbon: NativeBar["getNavbarButtons"] = (group, icons, limit) => {
    if (!active || limit < 2) return original(group, icons, limit);
    const buttons = original(group, icons, limit - 1);
    if (
      buttons.some(
        (b) => b.id === "navbar:command:mobile-view-actions:show-ribbon",
      )
    )
      return buttons;
    return [chrome.getNativeButton(id, button), ...buttons];
  };
  chrome.getNavbarButtons = withRibbon;
  chrome.requestPost();
  return () => {
    active = false;
    if (chrome.getNavbarButtons === withRibbon) {
      if (own) Object.defineProperty(chrome, "getNavbarButtons", own);
      else Reflect.deleteProperty(chrome, "getNavbarButtons");
    }
    if (chrome.sources.get(id) === button) chrome.sources.delete(id);
    chrome.requestPost();
  };
}

export default class MobileViewActions extends Plugin {
  settings = {
    header: parsePanel("header", null),
    ribbon: parsePanel("ribbon", null),
  };
  private headers = new Map<HTMLElement, () => void>();
  private releaseRibbon?: () => void;
  private native = false;
  async onload() {
    if (!Platform.isMobile) return;
    const data: unknown = await this.loadData();
    if (data && typeof data === "object") {
      if ("header" in data)
        this.settings.header = parsePanel("header", data.header);
      if ("ribbon" in data)
        this.settings.ribbon = parsePanel("ribbon", data.ribbon);
    }
    this.addSettingTab(new Settings(this.app, this));
    this.addCommand({
      id: "show-ribbon",
      name: text.ribbon,
      callback: () => openRibbon(this.app, this.settings.ribbon),
    });
    this.register(() => {
      this.clearHeaders();
      this.releaseRibbon?.();
    });
    const ws = this.app.workspace;
    ws.onLayoutReady(() => {
      const body = ws.rootSplit.doc.body;
      const observer = new MutationObserver(() => {
        if (this.native !== body.hasClass("has-native-chrome")) this.refresh();
      });
      observer.observe(body, { attributes: true, attributeFilter: ["class"] });
      this.register(() => observer.disconnect());
      this.registerEvent(ws.on("layout-change", () => this.refresh()));
      this.registerEvent(
        ws.on("active-leaf-change", () => {
          dismissPanel();
          this.refresh();
        }),
      );
      this.refresh();
    });
  }
  changed(rebind: boolean) {
    dismissPanel();
    if (rebind) {
      this.clearHeaders();
      this.refresh();
    }
  }
  clearHeaders() {
    dismissPanel();
    for (const cleanup of this.headers.values()) cleanup();
    this.headers.clear();
  }
  refresh() {
    const ws = this.app.workspace;
    const native = ws.rootSplit.doc.body.hasClass("has-native-chrome");
    if (native !== this.native) {
      this.clearHeaders();
      this.releaseRibbon?.();
      this.releaseRibbon = native
        ? bindRibbon(this.app, this.settings)
        : undefined;
      this.native = native;
    }
    const seen = new Set<HTMLElement>();
    ws.iterateRootLeaves((leaf) => {
      const v = leaf.view;
      if (!(v instanceof ItemView)) return;
      const bar = v.containerEl.querySelector<HTMLElement>(
        ":scope > .view-header > .view-actions",
      );
      if (!bar) return;
      seen.add(bar);
      if (!this.headers.has(bar))
        this.headers.set(bar, bindHeader(v, bar, this.settings.header, native));
    });
    for (const [bar, cleanup] of this.headers)
      if (!seen.has(bar)) {
        cleanup();
        this.headers.delete(bar);
      }
  }
}
