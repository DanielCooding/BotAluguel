import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from "discord.js";
import { getPixKey } from "../../database/repositories/pixRepository.js";
import { addPostedMessage, getProductById, listProductsBySeller, updateProduct } from "../../database/repositories/productRepository.js";
import { colors, container, replyV2, separator, text, v2Payload } from "../../utils/componentsV2.js";
import { customIds, splitCustomId } from "../../utils/customIds.js";
import { formatMoney } from "../../utils/money.js";
import { canManageSellerResource, requireConfig } from "../../utils/permissions.js";
import { buildPublicProductCard, buildSellerProductsPanel, buildProductStatusCard } from "../../utils/productViews.js";
import { buildProductSyncResultCard, syncPostedProductMessages } from "../../utils/productSync.js";

export async function handleProductSelect(interaction) {
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const selectedProductId = interaction.values[0];
  const products = await listProductsBySeller(interaction.guildId, interaction.user.id);

  await interaction.update(
    v2Payload(buildSellerProductsPanel({ seller: interaction.user, products, selectedProductId }), {
      allowedMentions: { parse: [] }
    })
  );
}

export async function handleProductButton(interaction) {
  const [, action, productId] = splitCustomId(interaction.customId);
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const product = await getProductById(productId);

  if (!product || product.guildId !== interaction.guildId) {
    await replyV2(interaction, notFoundCard(), { ephemeral: true });
    return;
  }

  if (!canManageSellerResource(interaction.member, config, product.sellerId)) {
    await replyV2(
      interaction,
      container(
        [
          text("## Acesso negado"),
          separator(),
          text("Somente o locador dono do produto ou a administracao pode gerenciar este produto.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  if (action === "edit") {
    await showEditModal(interaction, product);
    return;
  }

  if (action === "pause" || action === "activate") {
    const status = action === "pause" ? "paused" : "active";
    const updated = await updateProduct(product.id, { status });
    const products = await listProductsBySeller(interaction.guildId, product.sellerId);

    await interaction.update(
      v2Payload(buildSellerProductsPanel({ seller: interaction.user, products, selectedProductId: updated.id }), {
        allowedMentions: { parse: [] }
      })
    );

    const syncResult = await syncPostedProductMessages(interaction.guild, updated);

    if (syncResult.total > 0) {
      await interaction.followUp(v2Payload(buildProductSyncResultCard(syncResult), { ephemeral: true }));
    }

    return;
  }

  if (action === "post") {
    await postProduct(interaction, config, product);
    return;
  }

  if (action === "status") {
    await replyV2(interaction, buildProductStatusCard(product), { ephemeral: true, allowedMentions: { parse: [] } });
  }
}

async function showEditModal(interaction, product) {
  const modal = new ModalBuilder().setCustomId(customIds.productEditModal(product.id)).setTitle("Editar produto");

  const nameInput = new TextInputBuilder()
    .setCustomId("name")
    .setLabel("Nome")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100)
    .setValue(product.name);

  const valueInput = new TextInputBuilder()
    .setCustomId("price")
    .setLabel("Valor")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(32)
    .setValue(formatMoney(product.priceCents).replace("R$", "").trim());

  const descriptionInput = new TextInputBuilder()
    .setCustomId("description")
    .setLabel("Descricao")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1000)
    .setValue(product.description);

  const imageInput = new TextInputBuilder()
    .setCustomId("imageUrl")
    .setLabel("Imagem URL")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(400)
    .setValue(product.imageUrl || "");

  modal.addComponents(
    new ActionRowBuilder().addComponents(nameInput),
    new ActionRowBuilder().addComponents(valueInput),
    new ActionRowBuilder().addComponents(descriptionInput),
    new ActionRowBuilder().addComponents(imageInput)
  );

  await interaction.showModal(modal);
}

async function postProduct(interaction, config, product) {
  if (product.status !== "active") {
    await replyV2(
      interaction,
      container(
        [
          text("## Produto pausado"),
          separator(),
          text("Ative o produto antes de postar no canal de vendas.")
        ],
        colors.warning
      ),
      { ephemeral: true }
    );
    return;
  }

  const pix = await getPixKey(interaction.guildId, product.sellerId);

  if (!pix) {
    await replyV2(
      interaction,
      container(
        [
          text("## Pix pendente"),
          separator(),
          text("Configure sua chave Pix com `/setup pix` antes de publicar produtos.")
        ],
        colors.warning
      ),
      { ephemeral: true }
    );
    return;
  }

  const channel = await interaction.guild.channels.fetch(config.salesChannelId).catch(() => null);

  if (!channel?.isTextBased()) {
    await replyV2(
      interaction,
      container(
        [
          text("## Canal de vendas invalido"),
          separator(),
          text("Atualize o canal de vendas usando `/painel`.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  const message = await channel.send(v2Payload(buildPublicProductCard(product), { allowedMentions: { parse: [] } }));

  await addPostedMessage(product.id, {
    channelId: channel.id,
    messageId: message.id,
    postedBy: interaction.user.id
  });

  await replyV2(
    interaction,
    container(
      [
        text("## Produto publicado"),
        separator(),
        text(`O produto **${product.name}** foi postado em <#${channel.id}>.`)
      ],
      colors.success
    ),
    { ephemeral: true, allowedMentions: { parse: [] } }
  );
}

function notFoundCard() {
  return container(
    [
      text("## Produto nao encontrado"),
      separator(),
      text("Esse produto foi removido ou o identificador do botao expirou.")
    ],
    colors.danger
  );
}
