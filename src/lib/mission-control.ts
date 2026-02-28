import type { Config } from "./types";

const DESKTOP_HOTKEY_IDS: Record<number, number> = {
  1: 118, 2: 119, 3: 120, 4: 121, 5: 122, 6: 123,
  7: 124, 8: 125, 9: 126, 10: 127, 11: 128, 12: 129,
};

const FKEY_CODES: Record<string, number> = {
  f1: 122, f2: 120, f3: 99, f4: 118, f5: 96, f6: 97,
  f7: 98, f8: 100, f9: 101, f10: 109, f11: 103, f12: 111,
};

export function generateMissionControlCommands(config: Config): string[] {
  const commands: string[] = [];
  const domain = "com.apple.symbolichotkeys";

  for (const [spaceStr, binding] of Object.entries(config.spaces)) {
    const space = Number(spaceStr);
    const hotkeyId = DESKTOP_HOTKEY_IDS[space];
    if (hotkeyId === undefined) continue;

    const keyCode = FKEY_CODES[binding.key.toLowerCase()];
    if (keyCode === undefined) continue;

    const cmd = [
      `defaults write ${domain} AppleSymbolicHotKeys -dict-add ${hotkeyId}`,
      ` "<dict><key>enabled</key><true/><key>value</key><dict>`,
      `<key>parameters</key><array>`,
      `<integer>65535</integer>`,
      `<integer>${keyCode}</integer>`,
      `<integer>0</integer>`,
      `</array>`,
      `<key>type</key><string>standard</string>`,
      `</dict></dict>"`,
    ].join("");

    commands.push(cmd);
  }

  commands.push("");
  commands.push("# Restart preferences daemon to apply changes");
  commands.push("killall cfprefsd 2>/dev/null || true");

  return commands;
}

export function generateBackupScript(): string {
  return [
    "#!/bin/bash",
    "# Backup current Mission Control keyboard shortcuts",
    'BACKUP_DIR="${HOME}/.config/space-cycler/backups"',
    'mkdir -p "$BACKUP_DIR"',
    'TIMESTAMP=$(date +%Y%m%d_%H%M%S)',
    'BACKUP_FILE="${BACKUP_DIR}/shortcuts_${TIMESTAMP}.plist"',
    "",
    'defaults export com.apple.symbolichotkeys "$BACKUP_FILE"',
    'echo "Backed up to: $BACKUP_FILE"',
  ].join("\n");
}

export function generateRestoreScript(backupPath: string): string {
  return [
    "#!/bin/bash",
    "# Restore Mission Control shortcuts from backup",
    `BACKUP_FILE="${backupPath}"`,
    "",
    'if [ ! -f "$BACKUP_FILE" ]; then',
    '  echo "Backup file not found: $BACKUP_FILE"',
    "  exit 1",
    "fi",
    "",
    'defaults import com.apple.symbolichotkeys "$BACKUP_FILE"',
    "killall cfprefsd 2>/dev/null || true",
    'echo "Restored from: $BACKUP_FILE"',
  ].join("\n");
}
