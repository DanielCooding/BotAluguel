import { ChannelType } from "discord.js";

export const CONFIG_FIELDS = {
  ownerRoleId: {
    label: "Cargo de dono",
    kind: "role"
  },
  sellerRoleId: {
    label: "Cargo de locador/vendedor",
    kind: "role"
  },
  clientRoleId: {
    label: "Cargo de cliente",
    kind: "role"
  },
  logsChannelId: {
    label: "Canal de logs",
    kind: "channel",
    channelTypes: [ChannelType.GuildText]
  },
  salesChannelId: {
    label: "Canal de vendas/compras",
    kind: "channel",
    channelTypes: [ChannelType.GuildText]
  },
  cartsCategoryId: {
    label: "Categoria dos carrinhos",
    kind: "channel",
    channelTypes: [ChannelType.GuildCategory]
  }
};

export const REQUIRED_CONFIG_FIELDS = Object.keys(CONFIG_FIELDS);

export function missingConfigFields(config) {
  return REQUIRED_CONFIG_FIELDS.filter((field) => !config?.[field]);
}

export function isConfigComplete(config) {
  return missingConfigFields(config).length === 0;
}

export function formatConfigValue(config, field) {
  const value = config?.[field];

  if (!value) {
    return "`Nao configurado`";
  }

  return CONFIG_FIELDS[field]?.kind === "role" ? `<@&${value}>` : `<#${value}>`;
}
