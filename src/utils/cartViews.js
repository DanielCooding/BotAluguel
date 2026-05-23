import { actionRow, button, buttonStyles, colors, container, fileComponent, linkButton, mediaGallery, separator, text } from "./componentsV2.js";
import { customIds } from "./customIds.js";
import { formatMoney } from "./money.js";
import { productActionLabel, productTypeText } from "./productViews.js";

export function buildCartCard({ cart, product, pixKey, pixQrFilename, pixCopyPaste }) {
  return container(
    [
      text(`## Carrinho privado\nCliente: <@${cart.customerId}>\nLocador: <@${cart.sellerId}>`),
      separator(),
      text(`**Produto:** ${product.name}\n**Tipo:** ${productTypeText(product)}\n**Valor:** ${formatMoney(product.priceCents)}`),
      mediaGallery(product.imageUrl),
      separator(),
      text(
        pixQrFilename
          ? `**Pagamento via Pix:**\nEscaneie o QR Code abaixo ou copie a chave Pix do locador.\n\n**Chave Pix:**\n\`${pixKey}\``
          : `**Pagamento via Pix:**\nQR Code indisponivel porque o Pix do locador ainda nao tem nome do recebedor salvo.\n\n**Chave Pix:**\n\`${pixKey}\``
      ),
      pixQrFilename ? mediaGallery(`attachment://${pixQrFilename}`) : null,
      pixCopyPaste ? text(`**Pix Copia e Cola:**\n\`\`\`${pixCopyPaste}\`\`\``) : null,
      text("Depois de pagar, envie o comprovante neste canal e aguarde o locador confirmar manualmente."),
      actionRow([
        button({
          customId: customIds.cartFinalize(cart.id),
          label: "Finalizar compra",
          style: buttonStyles.success
        }),
        button({
          customId: customIds.cartCancel(cart.id),
          label: "Cancelar carrinho",
          style: buttonStyles.danger
        }),
        button({
          customId: customIds.cartTranscript(cart.id),
          label: "Gerar transcript",
          style: buttonStyles.secondary
        })
      ])
    ],
    colors.primary
  );
}

export function buildCartCreatedCard(channelId, product) {
  return container(
    [
      text(`## Carrinho criado\nSeu carrinho para **${product.name}** foi aberto com sucesso.`),
      separator(),
      actionRow([
        linkButton({
          label: "Abrir carrinho",
          url: `https://discord.com/channels/${product.guildId}/${channelId}`
        })
      ])
    ],
    colors.success
  );
}

export function buildSaleLogCard({ sale, product, cart, transcriptFilename }) {
  return container(
    [
      text(`## Venda finalizada\n**Produto:** ${product.name}\n**Tipo:** ${productActionLabel(product)}\n**Valor:** ${formatMoney(product.priceCents)}`),
      separator(),
      text(`**Cliente:** <@${cart.customerId}>\n**Locador:** <@${cart.sellerId}>\n**Data:** <t:${Math.floor(sale.createdAt.getTime() / 1000)}:F>`),
      fileComponent(transcriptFilename)
    ],
    colors.success
  );
}

export function buildTranscriptLogCard({ cart, product, transcriptFilename }) {
  return container(
    [
      text(`## Transcript gerado\n**Carrinho:** <#${cart.channelId}>\n**Produto:** ${product.name}\n**Cliente:** <@${cart.customerId}>\n**Locador:** <@${cart.sellerId}>`),
      fileComponent(transcriptFilename)
    ],
    colors.neutral
  );
}

export function buildCartClosedCard(reason) {
  return container(
    [
      text(`## Carrinho encerrado\n${reason}`),
      separator(),
      text("Este canal sera fechado automaticamente.")
    ],
    colors.warning
  );
}
