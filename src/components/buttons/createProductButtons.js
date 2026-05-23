import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from "discord.js";
import { colors, container, replyV2, separator, text } from "../../utils/componentsV2.js";
import { customIds, splitCustomId } from "../../utils/customIds.js";
import { isOwner, requireConfig, requireSeller } from "../../utils/permissions.js";

export async function handleCreateProductButton(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  const [, action, status, type, sellerId] = splitCustomId(interaction.customId);

  if (action !== "modal") {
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

  await interaction.showModal(buildCreateProductModal({ status, type, sellerId }));
}

function buildCreateProductModal({ status, type, sellerId }) {
  const modal = new ModalBuilder().setCustomId(customIds.createSubmitModal(status, type, sellerId)).setTitle("Criar produto");

  const nameInput = new TextInputBuilder()
    .setCustomId("name")
    .setLabel("Nome")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  const valueInput = new TextInputBuilder()
    .setCustomId("price")
    .setLabel("Valor")
    .setPlaceholder("Exemplo: 10,00")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(32);

  const descriptionInput = new TextInputBuilder()
    .setCustomId("description")
    .setLabel("Descricao")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1000);

  const imageInput = new TextInputBuilder()
    .setCustomId("imageUrl")
    .setLabel("Imagem URL")
    .setPlaceholder("Opcional")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(400);

  modal.addComponents(
    new ActionRowBuilder().addComponents(nameInput),
    new ActionRowBuilder().addComponents(valueInput),
    new ActionRowBuilder().addComponents(descriptionInput),
    new ActionRowBuilder().addComponents(imageInput)
  );

  return modal;
}
