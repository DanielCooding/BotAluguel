import { createProduct } from "../../database/repositories/productRepository.js";
import { colors, container, replyV2, separator, text } from "../../utils/componentsV2.js";
import { splitCustomId } from "../../utils/customIds.js";
import { parseMoneyToCents } from "../../utils/money.js";
import { isOwner, requireConfig, requireSeller } from "../../utils/permissions.js";
import { buildProductStatusCard } from "../../utils/productViews.js";
import { cleanText, normalizeOptionalUrl } from "../../utils/validators.js";

export async function handleCreateProductModal(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  const [, action, status, type, sellerId] = splitCustomId(interaction.customId);

  if (action !== "submit") {
    return;
  }

  if (sellerId !== interaction.user.id && !isOwner(interaction.member, config)) {
    await replyV2(
      interaction,
      container(
        [
          text("## Acesso negado"),
          separator(),
          text("Somente administradores podem criar produtos para outro locador.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  try {
    const product = await createProduct({
      guildId: interaction.guildId,
      sellerId,
      createdBy: interaction.user.id,
      name: cleanText(interaction.fields.getTextInputValue("name"), 100),
      priceCents: parseMoneyToCents(interaction.fields.getTextInputValue("price")),
      description: cleanText(interaction.fields.getTextInputValue("description"), 1000),
      imageUrl: normalizeOptionalUrl(interaction.fields.getTextInputValue("imageUrl")),
      status,
      type
    });

    await replyV2(interaction, buildProductStatusCard(product), { ephemeral: true, allowedMentions: { parse: [] } });
  } catch (error) {
    await replyV2(
      interaction,
      container(
        [
          text("## Produto nao criado"),
          separator(),
          text(error.message)
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
  }
}
