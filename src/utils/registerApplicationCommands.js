import { REST, Routes } from "discord.js";
import { env } from "../config/env.js";

export async function registerApplicationCommands(commands) {
  const body = commands.map((command) => command.data.toJSON());
  const rest = new REST({ version: "10" }).setToken(env.token);

  if (env.guildId) {
    await rest.put(Routes.applicationGuildCommands(env.clientId, env.guildId), { body });
    return `Registrados ${body.length} comandos no servidor ${env.guildId}.`;
  }

  await rest.put(Routes.applicationCommands(env.clientId), { body });
  return `Registrados ${body.length} comandos globais.`;
}
