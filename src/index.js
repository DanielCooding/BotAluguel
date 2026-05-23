import { Client, Collection, GatewayIntentBits, Partials } from "discord.js";
import { env } from "./config/env.js";
import { connectDatabase, closeDatabase } from "./database/mongo.js";
import { loadCommands } from "./utils/loadCommands.js";
import { registerApplicationCommands } from "./utils/registerApplicationCommands.js";
import registerReadyEvent from "./events/ready.js";
import registerInteractionCreateEvent from "./events/interactionCreate.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message]
});

client.commands = new Collection();
const commands = await loadCommands();

for (const command of commands) {
  client.commands.set(command.data.name, command);
}

if (env.autoRegisterCommands) {
  console.log(await registerApplicationCommands(commands));
}

await connectDatabase();

registerReadyEvent(client);
registerInteractionCreateEvent(client);

client.on("error", (error) => {
  console.error("Erro no cliente Discord:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Promise rejeitada sem tratamento:", error);
});

process.on("SIGINT", async () => {
  await closeDatabase();
  client.destroy();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await closeDatabase();
  client.destroy();
  process.exit(0);
});

await client.login(env.token);
