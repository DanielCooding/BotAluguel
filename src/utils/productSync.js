import { colors, container, separator, text, v2Payload } from "./componentsV2.js";
import { buildPublicProductCard } from "./productViews.js";

export async function syncPostedProductMessages(guild, product) {
  const postedMessages = dedupePostedMessages(product.postedMessages || []);
  const result = {
    total: postedMessages.length,
    updated: 0,
    failed: 0
  };

  for (const posted of postedMessages) {
    const channel = await guild.channels.fetch(posted.channelId).catch(() => null);

    if (!channel?.isTextBased()) {
      result.failed += 1;
      continue;
    }

    const message = await channel.messages.fetch(posted.messageId).catch(() => null);

    if (!message) {
      result.failed += 1;
      continue;
    }

    try {
      await message.edit(v2Payload(buildPublicProductCard(product), { allowedMentions: { parse: [] } }));
      result.updated += 1;
    } catch {
      result.failed += 1;
    }
  }

  return result;
}

function dedupePostedMessages(postedMessages) {
  const seen = new Set();

  return postedMessages.filter((posted) => {
    const key = `${posted.channelId}:${posted.messageId}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function buildProductSyncResultCard(result) {
  const color = result.failed > 0 ? colors.warning : colors.success;

  return container(
    [
      text("## Postagens sincronizadas"),
      separator(),
      text(`Cards encontrados: **${result.total}**\nCards atualizados: **${result.updated}**\nFalhas: **${result.failed}**`)
    ],
    color
  );
}
