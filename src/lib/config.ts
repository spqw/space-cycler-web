import type { Config } from "./types";

export const DEFAULT_CONFIG: Config = {
  spaces: {
    1: { key: "f1" },
    2: { key: "f2" },
    3: { key: "f3" },
    4: { key: "f4" },
    5: { key: "f5" },
    6: { key: "f6" },
    7: { key: "f7" },
    8: { key: "f8" },
    9: { key: "f9" },
    10: { key: "f10" },
    11: { key: "f11" },
    12: { key: "f12" },
  },
  behavior: {
    first_press: "switch_space",
    second_press: "cycle_windows",
  },
  alttab: {
    binary: "/Applications/AltTab.app/Contents/MacOS/AltTab",
    preferences: {},
  },
};

export function configToYaml(config: Config): string {
  const lines: string[] = ["spaces:"];
  for (const [num, binding] of Object.entries(config.spaces)) {
    lines.push(`  ${num}:`);
    lines.push(`    key: "${binding.key}"`);
  }
  lines.push("");
  lines.push("behavior:");
  lines.push(`  first_press: "${config.behavior.first_press}"`);
  lines.push(`  second_press: "${config.behavior.second_press}"`);
  lines.push("");
  lines.push("alttab:");
  lines.push(`  binary: "${config.alttab?.binary ?? "/Applications/AltTab.app/Contents/MacOS/AltTab"}"`);
  if (config.alttab?.preferences && Object.keys(config.alttab.preferences).length > 0) {
    lines.push("  preferences:");
    for (const [key, value] of Object.entries(config.alttab.preferences)) {
      if (typeof value === "string") {
        lines.push(`    ${key}: "${value}"`);
      } else {
        lines.push(`    ${key}: ${value}`);
      }
    }
  }
  return lines.join("\n");
}
