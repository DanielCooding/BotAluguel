import { PermissionFlagsBits } from "discord.js";
import { getGuildConfig, upsertGuildConfig } from "../../database/repositories/guildConfigRepository.js";
import { colors, container, replyV2, separator, text, v2Payload } from "../../utils/componentsV2.js";
import { CONFIG_FIELDS } from "../../utils/configState.js";
import { buildConfigPanel } from "../../utils/configViews.js";
import { customIds, splitCustomId } from "../../utils/customIds.js";

export async function handleConfigSelect(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    await replyV2(
      interaction,
      container(
        [
          text("## Acesso restrito"),
          separator(),
          text("Apenas administradores podem alterar o painel de configuracao.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  if (interaction.customId === customIds.configFieldSelect) {
    const activeField = interaction.values[0];
    const config = await getGuildConfig(interaction.guildId);

    await interaction.update(v2Payload(buildConfigPanel(config, activeField), { allowedMentions: { parse: [] } }));
    return;
  }

  const [, action, field] = splitCustomId(interaction.customId);

  if (action !== "value" || !CONFIG_FIELDS[field]) {
    return;
  }

  const selectedId = interaction.values[0];
  const updated = await upsertGuildConfig({
    guildId: interaction.guildId,
    [field]: selectedId,
    updatedBy: interaction.user.id
  });

  await interaction.update(v2Payload(buildConfigPanel(updated), { allowedMentions: { parse: [] } }));
}
