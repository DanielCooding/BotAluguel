import { AttachmentBuilder } from "discord.js";

export async function buildTranscript(channel, prefix = "transcript") {
  const filename = `${prefix}-${channel.id}.html`;
  const messages = await fetchAllMessages(channel);
  const html = renderTranscript(channel, messages);
  const attachment = new AttachmentBuilder(Buffer.from(html, "utf8"), { name: filename });

  return { attachment, filename };
}

async function fetchAllMessages(channel) {
  const messages = [];
  let before;

  while (true) {
    const batch = await channel.messages.fetch({ limit: 100, before });

    if (batch.size === 0) {
      break;
    }

    messages.push(...batch.values());
    before = batch.last().id;

    if (batch.size < 100) {
      break;
    }
  }

  return messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
}

function renderTranscript(channel, messages) {
  const rows = messages.map(renderMessage).join("\n");

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Transcript - ${escapeHtml(channel.name)}</title>
  <style>
    body { margin: 0; background: #111318; color: #e8eaed; font-family: Inter, Segoe UI, Arial, sans-serif; }
    header { padding: 24px; background: #191c24; border-bottom: 1px solid #2a2f3a; }
    main { max-width: 980px; margin: 0 auto; padding: 24px; }
    .meta { color: #aeb6c2; font-size: 14px; }
    .message { display: grid; grid-template-columns: 44px 1fr; gap: 12px; padding: 14px 0; border-bottom: 1px solid #242936; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; }
    .author { font-weight: 700; color: #fff; }
    .time { color: #96a0ad; font-size: 12px; margin-left: 8px; }
    .content { white-space: pre-wrap; line-height: 1.45; margin-top: 4px; }
    .component { margin-top: 8px; padding: 10px 12px; border-left: 3px solid #2f80ed; background: #181b23; border-radius: 6px; white-space: pre-wrap; }
    .attachment, .embed { margin-top: 8px; }
    a { color: #7ab7ff; }
    img.attachment-image { max-width: 420px; max-height: 280px; border-radius: 6px; display: block; margin-top: 8px; }
  </style>
</head>
<body>
  <header>
    <h1>#${escapeHtml(channel.name)}</h1>
    <div class="meta">Transcript gerado em ${new Date().toLocaleString("pt-BR")} com ${messages.length} mensagens.</div>
  </header>
  <main>
    ${rows || "<p>Nenhuma mensagem encontrada.</p>"}
  </main>
</body>
</html>`;
}

function renderMessage(message) {
  const avatar = message.author.displayAvatarURL({ extension: "png", size: 64 });
  const timestamp = new Date(message.createdTimestamp).toLocaleString("pt-BR");
  const content = message.content ? `<div class="content">${escapeHtml(message.content)}</div>` : "";
  const componentText = extractComponentText(message.components);
  const components = componentText ? `<div class="component">${escapeHtml(componentText)}</div>` : "";
  const attachments = [...message.attachments.values()].map(renderAttachment).join("");
  const embeds = message.embeds.map(renderEmbed).join("");

  return `<section class="message">
  <img class="avatar" src="${avatar}" alt="">
  <div>
    <div><span class="author">${escapeHtml(message.author.tag)}</span><span class="time">${timestamp}</span></div>
    ${content}
    ${components}
    ${embeds}
    ${attachments}
  </div>
</section>`;
}

function renderAttachment(attachment) {
  const safeUrl = escapeAttribute(attachment.url);
  const safeName = escapeHtml(attachment.name || "arquivo");

  if (attachment.contentType?.startsWith("image/")) {
    return `<div class="attachment"><a href="${safeUrl}">${safeName}</a><img class="attachment-image" src="${safeUrl}" alt="${safeName}"></div>`;
  }

  return `<div class="attachment"><a href="${safeUrl}">${safeName}</a></div>`;
}

function renderEmbed(embed) {
  const parts = [embed.title, embed.description]
    .filter(Boolean)
    .map((value) => escapeHtml(value))
    .join("\n");

  return parts ? `<div class="embed">${parts}</div>` : "";
}

function extractComponentText(components = []) {
  const parts = [];

  for (const component of components) {
    if (component.type === 10 && component.content) {
      parts.push(component.content);
    }

    if (component.components?.length) {
      parts.push(extractComponentText(component.components));
    }

    if (component.items?.length) {
      for (const item of component.items) {
        if (item.media?.url) {
          parts.push(item.media.url);
        }
      }
    }

    if (component.file?.url) {
      parts.push(component.file.url);
    }
  }

  return parts.filter(Boolean).join("\n\n");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
