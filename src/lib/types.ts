export interface SpaceBinding {
  key: string;
  space: number;
}

export interface Config {
  spaces: Record<number, { key: string }>;
  behavior: {
    first_press: "switch_space";
    second_press: "cycle_windows";
  };
  alttab?: {
    binary?: string;
    preferences?: Record<string, string | number | boolean>;
  };
}

export interface SkhdEntry {
  key: string;
  command: string;
  comment?: string;
}
