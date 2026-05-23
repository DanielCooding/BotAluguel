import { getCartById, getOpenCart, createCart, updateCart } from "../../database/repositories/cartRepository.js";
import { getGuildConfig } from "../../database/repositories/guildConfigRepository.js";
import { getPixKey } from "../../database/repositories/pixRepository.js";
import { getProductById } from "../../database/repositories/productRepository.js";
import { createSale } from "../../database/repositories/salesRepository.js";
import { createCartChannel, closeChannelLater } from "../../utils/channels.js";
import { colors, container, replyV2, separator, text, v2Payload } from "../../utils/componentsV2.js";
import { splitCustomId } from "../../utils/customIds.js";
import { canManageSellerResource, requireCartManager, requireConfig } from "../../utils/permissions.js";
import { buildCartCard, buildCartClosedCard, buildCartCreatedCard, buildSaleLogCard, buildTranscriptLogCard } from "../../utils/cartViews.js";
import { generatePixQrCodeAttachment } from "../../utils/pixQrCode.js";
import { buildTranscript } from "../../utils/transcript.js";

export async function handleCartButton(interaction) {
  const [, action, id] = splitCustomId(interaction.customId);

  if (action === "open") {
    await openCart(interaction, id);
    return;
  }

  if (action === "finalize") {
    await finalizeCart(interaction, id);
    return;
  }

  if (action === "cancel") {
    await cancelCart(interaction, id);
    return;
  }

  if (action === "transcript") {
    await generateCartTranscript(interaction, id);
  }
}

async function openCart(interaction, productId) {
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply({ flags: 64 });
  }

  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const product = await getProductById(productId);

  if (!product || product.guildId !== interaction.guildId || product.status !== "active") {
    await replyV2(
      interaction,
      container(
        [
          text("## Produto indisponivel"),
          separator(),
          text("Este produto foi pausado, removido ou nao esta mais disponivel.")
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
          text("## Pix indisponivel"),
          separator(),
          text("O locador ainda nao configurou uma chave Pix para este produto.")
        ],
        colors.warning
      ),
      { ephemeral: true }
    );
    return;
  }

  const existing = await getOpenCart({
    guildId: interaction.guildId,
    customerId: interaction.user.id,
    productId: product.id
  });

  if (existing) {
    await replyV2(
      interaction,
      container(
        [
          text("## Carrinho ja aberto"),
          separator(),
          text(`Voce ja tem um carrinho aberto para este produto: <#${existing.channelId}>.`)
        ],
        colors.warning
      ),
      { ephemeral: true, allowedMentions: { parse: [] } }
    );
    return;
  }

  const member = await interaction.guild.members.fetch(interaction.user.id);
  const channel = await createCartChannel({
    guild: interaction.guild,
    config,
    product,
    customer: member
  });

  const cart = await createCart({
    guildId: interaction.guildId,
    channelId: channel.id,
    productId: product.id,
    sellerId: product.sellerId,
    customerId: interaction.user.id,
    priceCents: product.priceCents
  });
  const pixQrCode = await buildPixQrCode(product, pix, cart);

  await channel.send(
    v2Payload(buildCartCard({ cart, product, pixKey: pix.pixKey, pixQrFilename: pixQrCode?.filename, pixCopyPaste: pixQrCode?.payload }), {
      files: pixQrCode ? [pixQrCode.attachment] : [],
      allowedMentions: { users: [...new Set([cart.customerId, cart.sellerId])], roles: [] }
    })
  );

  await replyV2(interaction, buildCartCreatedCard(channel.id, product), { ephemeral: true, allowedMentions: { parse: [] } });
}

async function buildPixQrCode(product, pix, cart) {
  try {
    if (!pix.receiverName) {
      console.warn(`Pix do locador ${product.sellerId} sem nome_recebedor; QR Code nao sera gerado.`);
      return null;
    }

    return await generatePixQrCodeAttachment({
      pixKey: pix.pixKey,
      amountCents: product.priceCents,
      receiverName: pix.receiverName,
      city: pix.receiverCity || "SAO PAULO",
      txId: `C${cart.id.slice(-20)}`
    });
  } catch (error) {
    console.error("Falha ao gerar QR Code Pix:", error);
    return null;
  }
}

async function finalizeCart(interaction, cartId) {
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const cart = await getCartById(cartId);

  if (!cart || cart.guildId !== interaction.guildId || cart.status !== "open") {
    await replyV2(interaction, cartUnavailableCard(), { ephemeral: true });
    return;
  }

  if (!(await requireCartManager(interaction, config, cart))) {
    return;
  }

  await interaction.deferReply({ flags: 64 });

  const product = await getProductById(cart.productId);
  const { attachment, filename } = await buildTranscript(interaction.channel, "venda");
  const sale = await createSale({
    guildId: interaction.guildId,
    channelId: interaction.channelId,
    cartId: cart.id,
    customerId: cart.customerId,
    sellerId: cart.sellerId,
    productId: cart.productId,
    productName: product?.name || "Produto removido",
    priceCents: cart.priceCents,
    finalizedBy: interaction.user.id
  });

  await updateCart(cart.id, {
    status: "closed",
    closedAt: new Date(),
    closedBy: interaction.user.id,
    saleId: sale.id
  });

  await giveClientRole(interaction, config, cart.customerId);
  await sendSaleLog(interaction, config, { sale, product, cart, attachment, filename });

  await interaction.channel.send(v2Payload(buildCartClosedCard("Pagamento confirmado e venda registrada.")));
  closeChannelLater(interaction.channel);

  await interaction.editReply(
    v2Payload(
      container(
        [
          text("## Venda finalizada"),
          separator(),
          text("Transcript enviado no canal de logs, venda registrada e carrinho agendado para fechamento.")
        ],
        colors.success
      ),
      { ephemeral: true }
    )
  );
}

async function cancelCart(interaction, cartId) {
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const cart = await getCartById(cartId);

  if (!cart || cart.guildId !== interaction.guildId || cart.status !== "open") {
    await replyV2(interaction, cartUnavailableCard(), { ephemeral: true });
    return;
  }

  const canCancel = cart.customerId === interaction.user.id || canManageSellerResource(interaction.member, config, cart.sellerId);

  if (!canCancel) {
    await replyV2(
      interaction,
      container(
        [
          text("## Acao restrita"),
          separator(),
          text("Apenas cliente, locador ou administracao podem cancelar este carrinho.")
        ],
        colors.danger
      ),
      { ephemeral: true }
    );
    return;
  }

  await updateCart(cart.id, {
    status: "canceled",
    closedAt: new Date(),
    closedBy: interaction.user.id
  });

  await interaction.reply(v2Payload(buildCartClosedCard("Carrinho cancelado."), { ephemeral: false }));
  closeChannelLater(interaction.channel);
}

async function generateCartTranscript(interaction, cartId) {
  const config = await requireConfig(interaction);

  if (!config) {
    return;
  }

  const cart = await getCartById(cartId);

  if (!cart || cart.guildId !== interaction.guildId) {
    await replyV2(interaction, cartUnavailableCard(), { ephemeral: true });
    return;
  }

  await interaction.deferReply({ flags: 64 });

  const product = await getProductById(cart.productId);
  const { attachment, filename } = await buildTranscript(interaction.channel, "transcript");
  const logsChannel = await interaction.guild.channels.fetch(config.logsChannelId).catch(() => null);

  if (!logsChannel?.isTextBased()) {
    await interaction.editReply(
      v2Payload(
        container(
          [
            text("## Canal de logs invalido"),
            separator(),
            text("Atualize o canal de logs usando `/painel`.")
          ],
          colors.danger
        ),
        { ephemeral: true }
      )
    );
    return;
  }

  await logsChannel.send(
    v2Payload(buildTranscriptLogCard({ cart, product: product || { name: "Produto removido" }, transcriptFilename: filename }), {
      files: [attachment],
      allowedMentions: { parse: [] }
    })
  );

  await interaction.editReply(
    v2Payload(
      container(
        [
          text("## Transcript enviado"),
          separator(),
          text(`O transcript foi enviado em <#${logsChannel.id}>.`)
        ],
        colors.success
      ),
      { ephemeral: true, allowedMentions: { parse: [] } }
    )
  );
}

async function sendSaleLog(interaction, config, { sale, product, cart, attachment, filename }) {
  const logsChannel = await interaction.guild.channels.fetch(config.logsChannelId).catch(() => null);

  if (!logsChannel?.isTextBased()) {
    return;
  }

  await logsChannel.send(
    v2Payload(buildSaleLogCard({ sale, product: product || { name: "Produto removido", priceCents: cart.priceCents, type: "aluguel" }, cart, transcriptFilename: filename }), {
      files: [attachment],
      allowedMentions: { parse: [] }
    })
  );
}

async function giveClientRole(interaction, config, customerId) {
  if (!config.clientRoleId) {
    return;
  }

  const member = await interaction.guild.members.fetch(customerId).catch(() => null);

  if (member) {
    await member.roles.add(config.clientRoleId, "Cliente apos venda finalizada.").catch(() => {});
  }
}

function cartUnavailableCard() {
  return container(
    [
      text("## Carrinho indisponivel"),
      separator(),
      text("Este carrinho nao existe mais ou ja foi encerrado.")
    ],
    colors.warning
  );
}
