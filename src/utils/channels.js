import { ChannelType, PermissionFlagsBits } from "discord.js";
import { sanitizeChannelName } from "./validators.js";

export async function createCartChannel({ guild, config, product, customer }) {
  const botId = guild.members.me?.id || guild.client.user.id;
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: botId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ManageMessages
      ]
    },
    {
      id: customer.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles
      ]
    },
    {
      id: product.sellerId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.ManageMessages
      ]
    }
  ];

  if (config.ownerRoleId) {
    overwrites.push({
      id: config.ownerRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.ManageChannels
      ]
    });
  }

  return guild.channels.create({
    name: sanitizeChannelName(`carrinho-${customer.user.username}-${product.name}`),
    type: ChannelType.GuildText,
    parent: config.cartsCategoryId,
    topic: `Carrinho de ${customer.user.tag} para o produto ${product.name}`,
    permissionOverwrites: overwrites,
    reason: "Carrinho privado criado pelo bot de vendas."
  });
}

export function closeChannelLater(channel, delay = 5000) {
  setTimeout(() => {
    channel.delete("Carrinho encerrado automaticamente.").catch(() => {});
  }, delay);
}
