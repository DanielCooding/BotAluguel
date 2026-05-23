import { PermissionFlagsBits } from "discord.js";
import { getGuildConfig } from "../database/repositories/guildConfigRepository.js";
import { colors, container, replyV2, separator, text } from "./componentsV2.js";
import { CONFIG_FIELDS, missingConfigFields } from "./configState.js";

export async function requireConfig(interaction) {
  const config = await getGuildConfig(interaction.guildId);

  const missingFields = missingConfigFields(config);

  if (!config || missingFields.length > 0) {
    await replyV2(
      interaction,
      container(
        [
          text("## Configuracao pendente"),
          separator(),
          text(
            [
              "Um administrador precisa completar o painel `/painel` antes de usar os sistemas de venda.",
              "",
              "**Itens pendentes:**",
              ...missingFields.map((field) => `- ${CONFIG_FIELDS[field].label}`)
            ].join("\n")
          )
        ],
        colors.warning
      ),
      { ephemeral: true }
    );

    return null;
  }

  return config;
}

export function isAdministrator(member) {
  return member.permissions.has(PermissionFlagsBits.Administrator);
}

export function hasRole(member, roleId) {
  return Boolean(roleId && member.roles.cache.has(roleId));
}

export function isOwner(member, config) {
  return isAdministrator(member) || hasRole(member, config.ownerRoleId);
}

export function isSeller(member, config) {
  return isOwner(member, config) || hasRole(member, config.sellerRoleId);
}

export function canManageSellerResource(member, config, sellerId) {
  return isOwner(member, config) || member.id === sellerId;
}

export async function requireSeller(interaction, config) {
  if (isSeller(interaction.member, config)) {
    return true;
  }

  await replyV2(
    interaction,
    container(
      [
        text("## Acesso restrito"),
        separator(),
        text("Apenas locadores, vendedores ou administradores podem usar esta acao.")
      ],
      colors.danger
    ),
    { ephemeral: true }
  );

  return false;
}

export async function requireCartManager(interaction, config, cart) {
  if (canManageSellerResource(interaction.member, config, cart.sellerId)) {
    return true;
  }

  await replyV2(
    interaction,
    container(
      [
        text("## Acao restrita"),
        separator(),
        text("Somente o locador dono do produto ou a administracao pode finalizar este carrinho.")
      ],
      colors.danger
    ),
    { ephemeral: true }
  );

  return false;
}
