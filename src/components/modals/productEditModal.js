import { getProductById, updateProduct } from "../../database/repositories/productRepository.js";
import { colors, container, replyV2, separator, text, v2Payload } from "../../utils/componentsV2.js";
import { splitCustomId } from "../../utils/customIds.js";
import { parseMoneyToCents } from "../../utils/money.js";
import { canManageSellerResource, requireConfig } from "../../utils/permissions.js";
import { buildProductStatusCard } from "../../utils/productViews.js";
import { buildProductSyncResultCard, syncPostedProductMessages } from "../../utils/productSync.js";
import { cleanText, normalizeOptionalUrl } from "../../utils/validators.js";

export async function handleProductEditModal(interaction) {
  const [, , productId] = splitCustomId(interaction.customId);
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const product = await getProductById(productId);

  if (!product || product.guildId !== interaction.guildId) {
    await replyV2(
      interaction,
      container(
        [
          text("## Produto nao encontrado"),
          separator(),
          text("Nao foi possivel localizar o produto para edicao.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  if (!canManageSellerResource(interaction.member, config, product.sellerId)) {
    await replyV2(
      interaction,
      container(
        [
          text("## Acesso negado"),
          separator(),
          text("Somente o locador dono do produto ou a administracao pode editar este produto.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  try {
    const updated = await updateProduct(product.id, {
      name: cleanText(interaction.fields.getTextInputValue("name"), 100),
      priceCents: parseMoneyToCents(interaction.fields.getTextInputValue("price")),
      description: cleanText(interaction.fields.getTextInputValue("description"), 1000),
      imageUrl: normalizeOptionalUrl(interaction.fields.getTextInputValue("imageUrl"))
    });

    await replyV2(interaction, buildProductStatusCard(updated), { ephemeral: true, allowedMentions: { parse: [] } });

    const syncResult = await syncPostedProductMessages(interaction.guild, updated);

    if (syncResult.total > 0) {
      await interaction.followUp(v2Payload(buildProductSyncResultCard(syncResult), { ephemeral: true }));
    }
  } catch (error) {
    await replyV2(
      interaction,
      container(
        [
          text("## Edicao nao aplicada"),
          separator(),
          text(error.message)
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
  }
}
