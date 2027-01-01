import { App, PluginSettingTab, SettingDefinitionGroup } from "obsidian";
import type MobileViewActions from "./main";
import { text } from "./text";

export const defaults = {
  mode: "fold",
  names: true,
  size: 20,
  rows: 0,
  columns: 4,
};
export type Panel = typeof defaults;
export type Area = "header" | "ribbon";
export function parsePanel(area: Area, data: unknown): Panel {
  const value = { ...defaults };
  if (!data || typeof data !== "object") return value;
  if (
    "mode" in data &&
    typeof data.mode === "string" &&
    [
      "fold",
      "grid",
      "scroll",
      area === "header" ? "inline" : "system",
    ].includes(data.mode)
  )
    value.mode = data.mode;
  if ("names" in data && typeof data.names === "boolean")
    value.names = data.names;
  for (const [key, min, max] of [
    ["size", 16, 28],
    ["rows", 0, 16],
    ["columns", 2, 5],
  ] as const) {
    const n: unknown = Reflect.get(data, key);
    if (typeof n === "number" && Number.isInteger(n) && n >= min && n <= max)
      value[key] = n;
  }
  return value;
}

export class Settings extends PluginSettingTab {
  constructor(
    app: App,
    private owner: MobileViewActions,
  ) {
    super(app, owner);
  }
  getSettingDefinitions(): SettingDefinitionGroup[] {
    return [this.group("header"), this.group("ribbon")];
  }
  private group(area: Area): SettingDefinitionGroup {
    const key = (name: string) => area + "." + name;
    const mode = () => this.owner.settings[area].mode;
    const custom = () => mode() !== "inline" && mode() !== "system";
    const options: Record<string, string> = {
      fold: text.fold,
      scroll: text.scroll,
      grid: text.grid,
    };
    if (area === "header") options.inline = text.inline;
    else options.system = text.system;
    return {
      type: "group",
      heading: area === "header" ? text.name : text.ribbonTitle,
      items: [
        {
          name: text.layout,
          desc: area === "header" ? text.desc : text.ribbonDesc,
          control: { type: "dropdown", key: key("mode"), options },
        },
        {
          name: text.names,
          visible: custom,
          control: { type: "toggle", key: key("names") },
        },
        {
          name: text.size,
          visible: custom,
          control: {
            type: "slider",
            key: key("size"),
            min: 16,
            max: 28,
            step: 1,
          },
        },
        {
          name: text.rows,
          visible: () => custom() && mode() !== "scroll",
          control: {
            type: "slider",
            key: key("rows"),
            min: 0,
            max: 16,
            step: 1,
          },
        },
        {
          name: text.columns,
          visible: () => mode() === "grid",
          control: {
            type: "slider",
            key: key("columns"),
            min: 2,
            max: 5,
            step: 1,
          },
        },
      ],
    };
  }
  getControlValue(key: string): unknown {
    const [area, field] = key.split(".");
    if (area !== "header" && area !== "ribbon") return undefined;
    const panel = this.owner.settings[area];
    return Object.prototype.hasOwnProperty.call(panel, field)
      ? panel[field as keyof Panel]
      : undefined;
  }
  async setControlValue(key: string, value: unknown) {
    const [area, field] = key.split(".");
    if (
      (area !== "header" && area !== "ribbon") ||
      !Object.prototype.hasOwnProperty.call(defaults, field)
    )
      return;
    const panel = this.owner.settings[area];
    const wasInline = panel.mode === "inline";
    Object.assign(panel, parsePanel(area, { ...panel, [field]: value }));
    this.owner.changed(
      area === "header" && wasInline !== (panel.mode === "inline"),
    );
    if (field === "mode") this.refreshDomState();
    await this.owner.saveData(this.owner.settings);
  }
}
