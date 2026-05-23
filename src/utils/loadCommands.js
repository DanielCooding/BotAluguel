import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const commandsPath = path.join(dirname, "..", "commands");

export async function loadCommands() {
  const files = await readdir(commandsPath);
  const commands = [];

  for (const file of files.filter((entry) => entry.endsWith(".js"))) {
    const command = await import(pathToFileURL(path.join(commandsPath, file)));

    if (command.data && command.execute) {
      commands.push(command);
    }
  }

  return commands;
}
