import type { Config } from "../lib/types";

const AVAILABLE_KEYS = [
  "f1","f2","f3","f4","f5","f6","f7","f8","f9","f10","f11","f12",
];

const ALTTAB_PREF_PRESETS: Record<string, Record<string, string | number | boolean>> = {
  minimal: {
    windowDisplayDelay: 0,
    fadeOutAnimation: false,
    hideSpaceNumberLabels: true,
  },
  comfortable: {
    windowDisplayDelay: 100,
    fadeOutAnimation: true,
    appearanceStyle: "0",
    showMinimizedWindows: "0",
  },
  custom: {},
};

export function ConfigEditor({
  config,
  onChange,
}: {
  config: Config;
  onChange: (c: Config) => void;
}) {
  const spaceCount = Object.keys(config.spaces).length;

  const setSpaceCount = (n: number) => {
    const clamped = Math.max(1, Math.min(12, n));
    const spaces: Config["spaces"] = {};
    for (let i = 1; i <= clamped; i++) {
      spaces[i] = config.spaces[i] ?? { key: `f${i}` };
    }
    onChange({ ...config, spaces });
  };

  const setKey = (space: number, key: string) => {
    onChange({
      ...config,
      spaces: { ...config.spaces, [space]: { key } },
    });
  };

  const setBinary = (binary: string) => {
    onChange({
      ...config,
      alttab: { ...config.alttab, binary },
    });
  };

  const applyPreset = (name: string) => {
    if (name === "custom") return;
    onChange({
      ...config,
      alttab: {
        ...config.alttab,
        preferences: { ...ALTTAB_PREF_PRESETS[name] },
      },
    });
  };

  const setPref = (key: string, value: string) => {
    const prefs = { ...config.alttab?.preferences };
    if (value === "") {
      delete prefs[key];
    } else {
      // try to parse as number or boolean
      if (value === "true") prefs[key] = true;
      else if (value === "false") prefs[key] = false;
      else if (!isNaN(Number(value)) && value.trim() !== "") prefs[key] = Number(value);
      else prefs[key] = value;
    }
    onChange({ ...config, alttab: { ...config.alttab, preferences: prefs } });
  };

  const addPref = () => {
    const prefs = { ...config.alttab?.preferences, newKey: "" };
    onChange({ ...config, alttab: { ...config.alttab, preferences: prefs } });
  };

  const removePref = (key: string) => {
    const prefs = { ...config.alttab?.preferences };
    delete prefs[key];
    onChange({ ...config, alttab: { ...config.alttab, preferences: prefs } });
  };

  return (
    <div className="config-editor">
      <div className="config-section">
        <h4>Spaces & Key Bindings</h4>
        <div className="space-count-row">
          <label>Number of spaces:</label>
          <input
            type="range"
            min={1}
            max={12}
            value={spaceCount}
            onChange={(e) => setSpaceCount(Number(e.target.value))}
          />
          <span className="count-badge">{spaceCount}</span>
        </div>

        <div className="bindings-grid">
          {Object.entries(config.spaces).map(([num, binding]) => (
            <div key={num} className="binding-row">
              <span className="space-label">Desktop {num}</span>
              <select
                value={binding.key}
                onChange={(e) => setKey(Number(num), e.target.value)}
              >
                {AVAILABLE_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {k.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="config-section">
        <h4>AltTab Settings</h4>
        <div className="input-row">
          <label>Binary path:</label>
          <input
            type="text"
            value={config.alttab?.binary ?? ""}
            onChange={(e) => setBinary(e.target.value)}
            className="full-width"
          />
        </div>

        <div className="input-row">
          <label>Preference preset:</label>
          <div className="preset-buttons">
            {Object.keys(ALTTAB_PREF_PRESETS).map((name) => (
              <button
                key={name}
                className="preset-btn"
                onClick={() => applyPreset(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="prefs-list">
          {Object.entries(config.alttab?.preferences ?? {}).map(
            ([key, value]) => (
              <div key={key} className="pref-row">
                <input
                  type="text"
                  value={key}
                  placeholder="key"
                  className="pref-key"
                  onChange={(e) => {
                    const prefs = { ...config.alttab?.preferences };
                    delete prefs[key];
                    prefs[e.target.value] = value;
                    onChange({
                      ...config,
                      alttab: { ...config.alttab, preferences: prefs },
                    });
                  }}
                />
                <input
                  type="text"
                  value={String(value)}
                  placeholder="value"
                  className="pref-value"
                  onChange={(e) => setPref(key, e.target.value)}
                />
                <button
                  className="remove-btn"
                  onClick={() => removePref(key)}
                  title="Remove"
                >
                  &times;
                </button>
              </div>
            )
          )}
          <button className="add-pref-btn" onClick={addPref}>
            + Add preference
          </button>
        </div>
      </div>
    </div>
  );
}
