import { SlashCommandBuilder } from "discord.js";
import { listProductsBySeller } from "../database/repositories/productRepository.js";
import { replyV2 } from "../utils/componentsV2.js";
import { requireConfig, requireSeller } from "../utils/permissions.js";
import { buildSellerProductsPanel } from "../utils/productViews.js";

export const data = new SlashCommandBuilder()
  .setName("meusprodutos")
  .setDescription("Abre o painel de gerenciamento dos seus produtos.");

export async function execute(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  const products = await listProductsBySeller(interaction.guildId, interaction.user.id);

  await replyV2(
    interaction,
    buildSellerProductsPanel({
      seller: interaction.user,
      products
    }),
    { ephemeral: true, allowedMentions: { parse: [] } }
  );
}
