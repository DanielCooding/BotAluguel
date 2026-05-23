import { handleCartButton } from "../components/buttons/cartButtons.js";
import { handleCreateProductButton } from "../components/buttons/createProductButtons.js";
import { handleProductButton, handleProductSelect } from "../components/buttons/productButtons.js";
import { handleConfigSelect } from "../components/selectMenus/configSelects.js";
import { handleCreateProductSelect } from "../components/selectMenus/createProductSelects.js";
import { handleCreateProductModal } from "../components/modals/createProductModal.js";
import { handleProductEditModal } from "../components/modals/productEditModal.js";
import { safeErrorReply } from "../utils/componentsV2.js";
import { customIds } from "../utils/customIds.js";

export default function registerInteractionCreateEvent(client) {
  client.on("interactionCreate", async (interaction) => {
    try {
      if (!interaction.inGuild()) {
        return;
      }

      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);

        if (!command) {
          return;
        }

        await command.execute(interaction);
        return;
      }

      if (interaction.isStringSelectMenu() && interaction.customId === customIds.productsSelect) {
        await handleProductSelect(interaction);
        return;
      }

      if (
        (interaction.isStringSelectMenu() || interaction.isRoleSelectMenu() || interaction.isChannelSelectMenu()) &&
        interaction.customId.startsWith("config:")
      ) {
        await handleConfigSelect(interaction);
        return;
      }

      if ((interaction.isStringSelectMenu() || interaction.isUserSelectMenu()) && interaction.customId.startsWith("create:")) {
        await handleCreateProductSelect(interaction);
        return;
      }

      if (interaction.isButton()) {
        if (interaction.customId.startsWith("create:")) {
          await handleCreateProductButton(interaction);
          return;
        }

        if (interaction.customId.startsWith("product:")) {
          await handleProductButton(interaction);
          return;
        }

        if (interaction.customId.startsWith("cart:")) {
          await handleCartButton(interaction);
          return;
        }
      }

      if (interaction.isModalSubmit() && interaction.customId.startsWith("product:editModal:")) {
        await handleProductEditModal(interaction);
        return;
      }

      if (interaction.isModalSubmit() && interaction.customId.startsWith("create:submit:")) {
        await handleCreateProductModal(interaction);
      }
    } catch (error) {
      console.error(error);
      await safeErrorReply(interaction, "Ocorreu um erro inesperado. Verifique os logs do bot.");
    }
  });
}
