import { SlashCommandBuilder } from "discord.js";
import { savePixKey } from "../database/repositories/pixRepository.js";
import { colors, container, replyV2, separator, text } from "../utils/componentsV2.js";
import { requireConfig, requireSeller } from "../utils/permissions.js";

export const data = new SlashCommandBuilder()
  .setName("setup")
  .setDescription("Configura dados pessoais do locador.")
  .addSubcommand((subcommand) =>
    subcommand
      .setName("pix")
      .setDescription("Salva ou atualiza sua chave Pix de recebimento.")
      .addStringOption((option) =>
        option.setName("chave").setDescription("Chave Pix que sera exibida nos carrinhos.").setRequired(true).setMaxLength(180)
      )
      .addStringOption((option) =>
        option
          .setName("nome_recebedor")
          .setDescription("Nome do titular da chave Pix, igual aparece no banco.")
          .setRequired(true)
          .setMaxLength(80)
      )
      .addStringOption((option) =>
        option.setName("cidade").setDescription("Cidade do recebedor. Opcional.").setRequired(false).setMaxLength(40)
      )
  );

export async function execute(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  const pixKey = interaction.options.getString("chave", true).trim();
  const receiverName = interaction.options.getString("nome_recebedor", true).trim();
  const receiverCity = (interaction.options.getString("cidade") || "SAO PAULO").trim();

  if (pixKey.length < 3) {
    await replyV2(
      interaction,
      container(
        [
          text("## Chave Pix invalida"),
          separator(),
          text("Informe uma chave Pix com pelo menos 3 caracteres.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  if (receiverName.length < 3) {
    await replyV2(
      interaction,
      container(
        [
          text("## Nome do recebedor invalido"),
          separator(),
          text("Informe o nome do titular da chave Pix, como aparece no banco.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  await savePixKey({
    guildId: interaction.guildId,
    sellerId: interaction.user.id,
    pixKey,
    receiverName,
    receiverCity
  });

  await replyV2(
    interaction,
    container(
      [
        text("## Pix configurado\nSua chave Pix foi salva e sera exibida nos seus carrinhos."),
        separator(),
        text(
          [
            `**Locador:** <@${interaction.user.id}>`,
            `**Chave Pix:** \`${pixKey}\``,
            `**Nome do recebedor:** ${receiverName}`,
            `**Cidade:** ${receiverCity}`,
            "",
            "Se sua chave Pix for telefone, use o formato com DDI, por exemplo `+5511999999999`."
          ].join("\n")
        )
      ],
      colors.success
    ),
    { ephemeral: true, allowedMentions: { parse: [] } }
  );
}
