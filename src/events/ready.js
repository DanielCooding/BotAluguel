export default function registerReadyEvent(client) {
  client.once("ready", () => {
    console.log(`Bot online como ${client.user.tag}.`);
  });
}
