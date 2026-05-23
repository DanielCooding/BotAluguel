import { colors, container, replyV2, separator, text, v2Payload } from "../../utils/componentsV2.js";
import { splitCustomId } from "../../utils/customIds.js";
import { isOwner, requireConfig, requireSeller } from "../../utils/permissions.js";
import { buildCreateProductPanel } from "../../utils/productViews.js";

export async function handleCreateProductSelect(interaction) {
  const config = await requireConfig(interaction);

  if (!config || !(await requireSeller(interaction, config))) {
    return;
  }

  const [, action, currentStatus, currentType, currentSellerId] = splitCustomId(interaction.customId);
  let status = currentStatus;
  let type = currentType;
  let sellerId = currentSellerId;
  const canChooseSeller = isOwner(interaction.member, config);

  if (action === "status") {
    status = interaction.values[0];
  }

  if (action === "type") {
    type = interaction.values[0];
  }

  if (action === "seller") {
    if (!canChooseSeller) {
      await replyV2(
        interaction,
        container(
          [
            text("## Acesso negado"),
            separator(),
            text("Somente administradores podem escolher outro locador como dono do produto.")
          ],
          colors.danger
        ),
        { ephemeral: true }
      );
      return;
    }

    sellerId = interaction.values[0];
  }

  await interaction.update(
    v2Payload(
      buildCreateProductPanel({
        sellerId,
        status,
        type,
        canChooseSeller
      }),
      { allowedMentions: { parse: [] } }
    )
  );
}
