import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { getGuildConfig } from "../database/repositories/guildConfigRepository.js";
import { replyV2 } from "../utils/componentsV2.js";
import { buildConfigPanel } from "../utils/configViews.js";

export const data = new SlashCommandBuilder()
  .setName("painel")
  .setDescription("Envia o painel interativo de configuracao do servidor.")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  const config = await getGuildConfig(interaction.guildId);

  await replyV2(interaction, buildConfigPanel(config), { allowedMentions: { parse: [] } });
}
