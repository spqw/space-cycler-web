import { useState, useMemo } from "react";
import { StepCard } from "./components/StepCard";
import { CodeBlock } from "./components/CodeBlock";
import { ConfigEditor } from "./components/ConfigEditor";
import "./App.css";
import { DEFAULT_CONFIG, configToYaml } from "./lib/config";
import { generateSkhdEntries, renderSkhdrc } from "./lib/skhd";
import {
  generateMissionControlCommands,
  generateBackupScript,
  generateRestoreScript,
} from "./lib/mission-control";
import { generateDefaultsWriteCommands } from "./lib/alttab-bridge";
import type { Config } from "./lib/types";

type Mode = "wizard" | "full-script";

function App() {
  const [config, setConfig] = useState<Config>(structuredClone(DEFAULT_CONFIG));
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<Mode>("wizard");
  const [restorePath, setRestorePath] = useState(
    "~/.config/space-cycler/backups/shortcuts_XXXXXXXX_XXXXXX.plist"
  );

  const toggleComplete = (step: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(step)) next.delete(step);
      else next.add(step);
      return next;
    });
  };

  // --- Generated outputs ---

  const backupScript = useMemo(() => generateBackupScript(), []);

  const mcCommands = useMemo(() => {
    const cmds = generateMissionControlCommands(config);
    return ["#!/bin/bash", "# Set Mission Control shortcuts for F1-F12 -> Desktop 1-12", "", ...cmds].join("\n");
  }, [config]);

  const altTabDefaults = useMemo(() => {
    const prefs = config.alttab?.preferences ?? {};
    if (Object.keys(prefs).length === 0) return "# No alt-tab preferences defined in config";
    const cmds = generateDefaultsWriteCommands(prefs);
    return ["#!/bin/bash", "# Write alt-tab preferences via defaults", ...cmds].join("\n");
  }, [config]);

  const skhdrc = useMemo(() => {
    const entries = generateSkhdEntries(config);
    return renderSkhdrc(entries);
  }, [config]);

  const restoreScript = useMemo(
    () => generateRestoreScript(restorePath),
    [restorePath]
  );

  const yamlConfig = useMemo(() => configToYaml(config), [config]);

  const fullScript = useMemo(() => {
    return [
      "#!/bin/bash",
      "set -euo pipefail",
      "",
      "# ============================================",
      "# Full apply script for space-cycler config",
      "# ============================================",
      "",
      "# --- Step 1: Backup current Mission Control shortcuts ---",
      backupScript.split("\n").slice(1).join("\n"),
      "",
      "# --- Step 2: Set Mission Control shortcuts (F1-F12 -> Desktops) ---",
      mcCommands.split("\n").slice(1).join("\n"),
      "",
      "# --- Step 3: Write alt-tab preferences ---",
      altTabDefaults.startsWith("#!") ? altTabDefaults.split("\n").slice(1).join("\n") : altTabDefaults,
      "",
      "# --- Step 4: Write skhdrc (append to ~/.skhdrc) ---",
      'cat >> ~/.skhdrc << \'SKHD_EOF\'',
      skhdrc,
      "SKHD_EOF",
      "",
      'echo "All done! Restart skhd: skhd --restart-service"',
    ].join("\n");
  }, [backupScript, mcCommands, altTabDefaults, skhdrc]);

  return (
    <div className="app">
      <header>
        <div className="header-inner">
          <div className="logo-row">
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
                <path d="M6 8h2M10 8h2M14 8h2M8 11h8" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h1>Space Window Cycler</h1>
              <p className="subtitle">
                Interactive setup for{" "}
                <a
                  href="https://github.com/spqw/tool-space-window-cycler"
                  target="_blank"
                  rel="noopener"
                >
                  yabai + skhd + alt-tab-macos
                </a>{" "}
                F1-F12 space switching
              </p>
            </div>
          </div>

          <div className="mode-toggle">
            <button
              className={mode === "wizard" ? "active" : ""}
              onClick={() => setMode("wizard")}
            >
              Step-by-step
            </button>
            <button
              className={mode === "full-script" ? "active" : ""}
              onClick={() => setMode("full-script")}
            >
              Full script
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* How it works */}
        <section className="how-it-works">
          <h2>How it works</h2>
          <div className="flow-diagram">
            <div className="flow-node">
              <div className="flow-key">F1-F12</div>
              <div className="flow-label">Key press</div>
            </div>
            <div className="flow-arrow">&rarr;</div>
            <div className="flow-node">
              <div className="flow-key">skhd</div>
              <div className="flow-label">Intercepts hotkey</div>
            </div>
            <div className="flow-arrow">&rarr;</div>
            <div className="flow-node split">
              <div className="flow-branch">
                <div className="flow-key">yabai</div>
                <div className="flow-label">Switch space (if different)</div>
              </div>
              <div className="flow-or">or</div>
              <div className="flow-branch">
                <div className="flow-key">AltTab</div>
                <div className="flow-label">Cycle windows (if same)</div>
              </div>
            </div>
          </div>
        </section>

        {/* Prerequisites */}
        <section className="prereqs">
          <h2>Prerequisites</h2>
          <div className="prereq-grid">
            {[
              {
                name: "yabai",
                url: "https://github.com/koekeishiya/yabai",
                desc: "Tiling window manager",
                install: "brew install koekeishiya/formulae/yabai",
              },
              {
                name: "skhd",
                url: "https://github.com/koekeishiya/skhd",
                desc: "Simple hotkey daemon",
                install: "brew install koekeishiya/formulae/skhd",
              },
              {
                name: "AltTab",
                url: "https://github.com/lwouis/alt-tab-macos",
                desc: "Alt-Tab app switcher",
                install: "brew install --cask alt-tab",
              },
            ].map((p) => (
              <div key={p.name} className="prereq-card">
                <h4>
                  <a href={p.url} target="_blank" rel="noopener">
                    {p.name}
                  </a>
                </h4>
                <p>{p.desc}</p>
                <code>{p.install}</code>
              </div>
            ))}
          </div>
        </section>

        {/* Config Editor */}
        <section className="config-section-wrapper">
          <h2>Configuration</h2>
          <p className="section-desc">
            Adjust space bindings, AltTab binary path, and preferences.
            All generated commands below update in real-time.
          </p>
          <div className="config-layout">
            <div className="config-editor-panel">
              <ConfigEditor config={config} onChange={setConfig} />
            </div>
            <div className="config-yaml-panel">
              <h4>Generated YAML config</h4>
              <CodeBlock code={yamlConfig} language="yaml" filename="space-cycler.yaml" />
            </div>
          </div>
        </section>

        {/* Wizard or Full Script */}
        {mode === "wizard" ? (
          <section className="wizard">
            <h2>Setup Steps</h2>
            <p className="section-desc">
              Follow each step in order. Click a step to expand it and see the
              commands to run. Mark each step as done when complete.
            </p>

            <StepCard
              number={1}
              title="Backup Mission Control shortcuts"
              description="Save current keyboard shortcuts so they can be restored later."
              active={activeStep === 0}
              completed={completedSteps.has(0)}
              onClick={() => setActiveStep(0)}
            >
              <div className="step-instructions">
                <p>
                  Run this script to back up the current Mission Control keyboard
                  shortcuts to a timestamped plist file under{" "}
                  <code>~/.config/space-cycler/backups/</code>.
                </p>
                <CodeBlock code={backupScript} filename="backup.sh" />
                <div className="step-actions">
                  <button
                    className="mark-done-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(0);
                    }}
                  >
                    {completedSteps.has(0) ? "Mark undone" : "Mark as done"}
                  </button>
                </div>
              </div>
            </StepCard>

            <StepCard
              number={2}
              title="Set Mission Control shortcuts"
              description="Remap F1-F12 to switch to Desktop 1-12 via defaults write."
              active={activeStep === 1}
              completed={completedSteps.has(1)}
              onClick={() => setActiveStep(1)}
            >
              <div className="step-instructions">
                <p>
                  These commands write plist entries into{" "}
                  <code>com.apple.symbolichotkeys</code> to bind each F-key to
                  its corresponding Desktop. The final command restarts{" "}
                  <code>cfprefsd</code> so changes take effect immediately.
                </p>
                <CodeBlock code={mcCommands} filename="mission-control.sh" />
                <div className="step-actions">
                  <button
                    className="mark-done-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(1);
                    }}
                  >
                    {completedSteps.has(1) ? "Mark undone" : "Mark as done"}
                  </button>
                </div>
              </div>
            </StepCard>

            <StepCard
              number={3}
              title="Configure AltTab preferences"
              description="Write alt-tab-macos UserDefaults from the configuration above."
              active={activeStep === 2}
              completed={completedSteps.has(2)}
              onClick={() => setActiveStep(2)}
            >
              <div className="step-instructions">
                <p>
                  These commands push the preferences defined in the config
                  editor into macOS UserDefaults for alt-tab-macos.
                </p>
                <CodeBlock code={altTabDefaults} filename="alttab-defaults.sh" />
                <div className="step-actions">
                  <button
                    className="mark-done-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(2);
                    }}
                  >
                    {completedSteps.has(2) ? "Mark undone" : "Mark as done"}
                  </button>
                </div>
              </div>
            </StepCard>

            <StepCard
              number={4}
              title="Generate skhd config"
              description="Create skhdrc entries that wire F1-F12 to space switching + window cycling."
              active={activeStep === 3}
              completed={completedSteps.has(3)}
              onClick={() => setActiveStep(3)}
            >
              <div className="step-instructions">
                <p>
                  Append these entries to <code>~/.skhdrc</code>. Each F-key
                  checks the current space via <code>yabai</code>: if already on
                  the target space, it calls AltTab to cycle windows; otherwise
                  it switches to that space.
                </p>
                <CodeBlock code={skhdrc} filename=".skhdrc" />
                <p className="hint">
                  After writing the file, restart skhd:
                </p>
                <CodeBlock code="skhd --restart-service" />
                <div className="step-actions">
                  <button
                    className="mark-done-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(3);
                    }}
                  >
                    {completedSteps.has(3) ? "Mark undone" : "Mark as done"}
                  </button>
                </div>
              </div>
            </StepCard>

            <StepCard
              number={5}
              title="Restore (if needed)"
              description="Revert Mission Control shortcuts from the backup created in step 1."
              active={activeStep === 4}
              completed={completedSteps.has(4)}
              onClick={() => setActiveStep(4)}
            >
              <div className="step-instructions">
                <p>
                  If something goes wrong, use this script to restore the
                  original Mission Control shortcuts. Replace the path with the
                  actual backup file from step 1.
                </p>
                <div className="input-row">
                  <label>Backup file path:</label>
                  <input
                    type="text"
                    value={restorePath}
                    onChange={(e) => setRestorePath(e.target.value)}
                    className="full-width"
                  />
                </div>
                <CodeBlock code={restoreScript} filename="restore.sh" />
              </div>
            </StepCard>
          </section>
        ) : (
          <section className="full-script-section">
            <h2>Full Apply Script</h2>
            <p className="section-desc">
              A single script that performs all steps: backup, Mission Control
              shortcuts, AltTab preferences, and skhdrc generation. Review
              carefully before running.
            </p>
            <CodeBlock code={fullScript} filename="apply-space-cycler.sh" />
          </section>
        )}
      </main>

      <footer>
        <p>
          Generated for{" "}
          <a
            href="https://github.com/spqw/tool-space-window-cycler"
            target="_blank"
            rel="noopener"
          >
            spqw/tool-space-window-cycler
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
