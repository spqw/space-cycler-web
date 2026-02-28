export function generateDefaultsWriteCommands(
  preferences: Record<string, string | number | boolean>
): string[] {
  const domain = "com.lwouis.alt-tab-macos";
  const commands: string[] = [];

  for (const [key, value] of Object.entries(preferences)) {
    if (typeof value === "boolean") {
      commands.push(`defaults write ${domain} ${key} -bool ${value}`);
    } else if (typeof value === "number") {
      if (Number.isInteger(value)) {
        commands.push(`defaults write ${domain} ${key} -int ${value}`);
      } else {
        commands.push(`defaults write ${domain} ${key} -float ${value}`);
      }
    } else {
      commands.push(`defaults write ${domain} ${key} -string "${value}"`);
    }
  }

  return commands;
}
