import { actionRow, button, buttonStyles, colors, container, mediaGallery, separator, stringSelect, text, userSelect } from "./componentsV2.js";
import { customIds } from "./customIds.js";
import { formatMoney } from "./money.js";

const statusLabel = {
  active: "Ativo",
  paused: "Pausado"
};

const typeLabel = {
  aluguel: "Aluguel",
  compra: "Compra"
};

export function productStatusText(product) {
  return statusLabel[product.status] || product.status;
}

export function productTypeText(product) {
  return typeLabel[product.type] || "Aluguel";
}

export function productActionLabel(product) {
  return product.type === "compra" ? "Comprar" : "Alugar";
}

export function buildCreateProductPanel({ sellerId, status = "active", type = "aluguel", canChooseSeller = false }) {
  const productDraft = { sellerId, status, type };

  return container(
    [
      text("## Criar Produto\nConfigure o tipo, status e locador. Depois abra o formulario para preencher os dados do produto."),
      separator(),
      text(
        [
          `**Locador dono:** <@${sellerId}>`,
          `**Tipo:** ${productTypeText(productDraft)}`,
          `**Status:** ${productStatusText(productDraft)}`
        ].join("\n")
      ),
      actionRow([
        stringSelect({
          customId: customIds.createTypeSelect(status, type, sellerId),
          placeholder: "Tipo de produto",
          options: [
            {
              label: "Aluguel",
              value: "aluguel",
              description: "O botao publico ficara como Alugar Produto",
              default: type === "aluguel"
            },
            {
              label: "Compra",
              value: "compra",
              description: "O botao publico ficara como Comprar Produto",
              default: type === "compra"
            }
          ]
        })
      ]),
      actionRow([
        stringSelect({
          customId: customIds.createStatusSelect(status, type, sellerId),
          placeholder: "Status inicial",
          options: [
            {
              label: "Ativo",
              value: "active",
              description: "Produto pode ser postado e vendido",
              default: status === "active"
            },
            {
              label: "Pausado",
              value: "paused",
              description: "Produto fica salvo, mas nao pode ser vendido",
              default: status === "paused"
            }
          ]
        })
      ]),
      actionRow([
        userSelect({
          customId: customIds.createSellerSelect(status, type, sellerId),
          placeholder: canChooseSeller ? "Selecionar locador dono" : "Somente administradores alteram o locador",
          disabled: !canChooseSeller
        })
      ]),
      actionRow([
        button({
          customId: customIds.createOpenModal(status, type, sellerId),
          label: "Abrir formulario",
          style: buttonStyles.success,
          emoji: { name: "📝" }
        })
      ])
    ],
    colors.primary
  );
}

export function buildSellerProductsPanel({ seller, products, selectedProductId }) {
  const selectedProduct = products.find((product) => product.id === selectedProductId) || products[0] || null;
  const components = [
    text(`## Meus Produtos\nGerencie seus produtos cadastrados, publique no canal de vendas e acompanhe o status.`),
    separator()
  ];

  if (products.length === 0) {
    components.push(text("Nenhum produto cadastrado ainda. Use `/criar` para adicionar o primeiro produto."));
  } else {
    components.push(text(buildProductList(products)));
    components.push(
      actionRow([
        stringSelect({
          customId: customIds.productsSelect,
          placeholder: "Selecione um produto",
          options: products.slice(0, 25).map((product) => ({
            label: product.name.slice(0, 100),
            value: product.id,
            description: `${formatMoney(product.priceCents)} - ${productStatusText(product)}`.slice(0, 100),
            default: product.id === selectedProduct.id
          }))
        })
      ])
    );

    components.push(separator({ divider: false, spacing: 1 }));
    components.push(text(productDetailsBlock(selectedProduct)));
    components.push(mediaGallery(selectedProduct.imageUrl));
    components.push(
      actionRow([
        button({
          customId: customIds.productEdit(selectedProduct.id),
          label: "Editar",
          style: buttonStyles.primary
        }),
        selectedProduct.status === "active"
          ? button({
              customId: customIds.productPause(selectedProduct.id),
              label: "Pausar",
              style: buttonStyles.secondary
            })
          : button({
              customId: customIds.productActivate(selectedProduct.id),
              label: "Ativar",
              style: buttonStyles.success
            }),
        button({
          customId: customIds.productPost(selectedProduct.id),
          label: "Postar",
          style: buttonStyles.success,
          disabled: selectedProduct.status !== "active"
        }),
        button({
          customId: customIds.productStatus(selectedProduct.id),
          label: "Status",
          style: buttonStyles.secondary
        })
      ])
    );
  }

  components.push(separator({ divider: false, spacing: 1 }));
  components.push(text(`Painel de <@${seller.id}>.`));

  return container(components, colors.primary);
}

function buildProductList(products) {
  const lines = products.slice(0, 12).map((product, index) => {
    return `${index + 1}. **${product.name}** - ${formatMoney(product.priceCents)} - ${productStatusText(product)}`;
  });

  if (products.length > 12) {
    lines.push(`...e mais ${products.length - 12} produto(s).`);
  }

  return `**Produtos cadastrados (${products.length}):**\n${lines.join("\n")}`;
}

export function buildPublicProductCard(product) {
  const isActive = product.status === "active";
  const statusIcon = isActive ? "🟢" : "🟡";
  const statusText = isActive ? `Produto disponivel para ${productActionLabel(product).toLowerCase()}!` : "Produto pausado pelo locador.";

  const components = [
    text(
      [
        `### 📦 ${product.name}`,
        "",
        "📝 **Descricao do Produto:**",
        product.description,
        "",
        `💰 **Preco**\n${formatMoney(product.priceCents)}`,
        "",
        `👥 **Locador**\n<@${product.sellerId}>`,
        "",
        `${statusIcon} **Status**\n${statusText}`
      ].join("\n")
    ),
    mediaGallery(product.imageUrl),
    actionRow([
      button({
        customId: customIds.cartOpen(product.id),
        label: isActive ? `${productActionLabel(product)} Produto` : "Produto pausado",
        style: isActive ? buttonStyles.success : buttonStyles.secondary,
        emoji: { name: isActive ? "🛒" : "⏸️" },
        disabled: !isActive
      })
    ])
  ];

  return container(components, isActive ? colors.success : colors.warning);
}

export function buildProductStatusCard(product) {
  return container(
    [
      text(`## Status do produto\n${productDetailsBlock(product)}`),
      mediaGallery(product.imageUrl)
    ],
    product.status === "active" ? colors.success : colors.warning
  );
}

export function productDetailsBlock(product) {
  return [
    `**Produto:** ${product.name}`,
    `**Tipo:** ${productTypeText(product)}`,
    `**Valor:** ${formatMoney(product.priceCents)}`,
    `**Status:** ${productStatusText(product)}`,
    `**Locador:** <@${product.sellerId}>`,
    "",
    `**Descricao:** ${product.description}`
  ].join("\n");
}
