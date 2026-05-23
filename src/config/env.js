import "dotenv/config";

const required = ["BOT_TOKEN", "DISCORD_CLIENT_ID", "DATABASE_URL"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(`Variaveis de ambiente ausentes: ${missing.join(", ")}`);
}

export const env = {
  token: process.env.BOT_TOKEN,
  clientId: process.env.DISCORD_CLIENT_ID,
  guildId: process.env.DISCORD_GUILD_ID || null,
  databaseUrl: process.env.DATABASE_URL,
  databaseName: process.env.DATABASE_NAME || "bot_apostado",
  autoRegisterCommands: String(process.env.AUTO_REGISTER_COMMANDS || "").toLowerCase() === "true"
};
