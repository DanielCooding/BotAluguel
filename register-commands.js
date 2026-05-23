import { loadCommands } from "./src/utils/loadCommands.js";
import { registerApplicationCommands } from "./src/utils/registerApplicationCommands.js";

const commands = await loadCommands();
const message = await registerApplicationCommands(commands);

console.log(message);
