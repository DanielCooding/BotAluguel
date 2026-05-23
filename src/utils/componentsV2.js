export const COMPONENTS_V2_FLAG = 1 << 15;
export const EPHEMERAL_FLAG = 1 << 6;

export const colors = {
  primary: 0x2f80ed,
  success: 0x27ae60,
  warning: 0xf2c94c,
  danger: 0xeb5757,
  neutral: 0x8a94a6
};

export const buttonStyles = {
  primary: 1,
  secondary: 2,
  success: 3,
  danger: 4,
  link: 5
};

export function text(content) {
  return {
    type: 10,
    content: String(content).slice(0, 4000)
  };
}

export function separator({ divider = true, spacing = 1 } = {}) {
  return {
    type: 14,
    divider,
    spacing
  };
}

export function container(components, accentColor = colors.primary) {
  return {
    type: 17,
    accent_color: accentColor,
    components: components.filter(Boolean)
  };
}

export function actionRow(components) {
  return {
    type: 1,
    components: components.filter(Boolean)
  };
}

export function button({ customId, label, style = buttonStyles.secondary, emoji, disabled = false }) {
  return {
    type: 2,
    style,
    label,
    custom_id: customId,
    emoji,
    disabled
  };
}

export function linkButton({ label, url, emoji, disabled = false }) {
  return {
    type: 2,
    style: buttonStyles.link,
    label,
    url,
    emoji,
    disabled
  };
}

export function stringSelect({ customId, placeholder, options, disabled = false, minValues = 1, maxValues = 1 }) {
  return {
    type: 3,
    custom_id: customId,
    placeholder,
    min_values: minValues,
    max_values: maxValues,
    disabled,
    options
  };
}

export function userSelect({ customId, placeholder, disabled = false, minValues = 1, maxValues = 1 }) {
  return {
    type: 5,
    custom_id: customId,
    placeholder,
    min_values: minValues,
    max_values: maxValues,
    disabled
  };
}

export function roleSelect({ customId, placeholder, disabled = false, minValues = 1, maxValues = 1 }) {
  return {
    type: 6,
    custom_id: customId,
    placeholder,
    min_values: minValues,
    max_values: maxValues,
    disabled
  };
}

export function channelSelect({ customId, placeholder, channelTypes, disabled = false, minValues = 1, maxValues = 1 }) {
  return {
    type: 8,
    custom_id: customId,
    placeholder,
    channel_types: channelTypes,
    min_values: minValues,
    max_values: maxValues,
    disabled
  };
}

export function mediaGallery(url) {
  if (!url) {
    return null;
  }

  return {
    type: 12,
    items: [
      {
        media: {
          url
        }
      }
    ]
  };
}

export function fileComponent(filename) {
  return {
    type: 13,
    file: {
      url: `attachment://${filename}`
    }
  };
}

export function v2Payload(components, { ephemeral = false, files = [], allowedMentions } = {}) {
  return {
    flags: COMPONENTS_V2_FLAG | (ephemeral ? EPHEMERAL_FLAG : 0),
    components: Array.isArray(components) ? components : [components],
    files,
    allowedMentions
  };
}

export async function replyV2(interaction, components, options = {}) {
  const payload = v2Payload(components, options);

  if (interaction.deferred) {
    return interaction.editReply(payload);
  }

  if (interaction.replied) {
    return interaction.followUp(payload);
  }

  return interaction.reply(payload);
}

export async function safeErrorReply(interaction, message = "Nao consegui concluir essa acao agora.") {
  const errorCard = container(
    [
      text("## Algo deu errado"),
      separator(),
      text(message)
    ],
    colors.danger
  );

  try {
    await replyV2(interaction, errorCard, { ephemeral: true });
  } catch {
    // Interaction may already be expired or answered by Discord.
  }
}
