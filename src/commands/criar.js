import { SlashCommandBuilder } from "discord.js";
import { replyV2 } from "../utils/componentsV2.js";
import { isOwner, requireConfig, requireSeller } from "../utils/permissions.js";
import { buildCreateProductPanel } from "../utils/productViews.js";

export const data = new SlashCommandBuilder()
  .setName("criar")
  .setDescription("Abre o painel interativo para cadastrar um novo produto.");

export async function execute(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  await replyV2(
    interaction,
    buildCreateProductPanel({
      sellerId: interaction.user.id,
      status: "active",
      type: "aluguel",
      canChooseSeller: isOwner(interaction.member, config)
    }),
    { ephemeral: true, allowedMentions: { parse: [] } }
  );
}
