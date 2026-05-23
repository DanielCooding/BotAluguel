import {
  actionRow,
  channelSelect,
  colors,
  container,
  roleSelect,
  separator,
  stringSelect,
  text
} from "./componentsV2.js";
import { CONFIG_FIELDS, formatConfigValue, isConfigComplete } from "./configState.js";
import { customIds } from "./customIds.js";

export function buildConfigPanel(config, activeField = null) {
  const activeDefinition = activeField ? CONFIG_FIELDS[activeField] : null;
  const components = [
    text("## Painel de Configuracao\nSelecione cada item abaixo para deixar o sistema pronto para vendas e carrinhos privados."),
    separator(),
    text(buildConfigSummary(config)),
    actionRow([
      stringSelect({
        customId: customIds.configFieldSelect,
        placeholder: "Escolha o que deseja configurar",
        options: Object.entries(CONFIG_FIELDS).map(([field, definition]) => ({
          label: definition.label,
          value: field,
          description: config?.[field] ? "Configurado" : "Pendente",
          default: field === activeField
        }))
      })
    ])
  ];

  if (activeDefinition) {
    components.push(separator({ divider: false, spacing: 1 }));
    components.push(text(`**Configurando:** ${activeDefinition.label}`));
    components.push(actionRow([buildValueSelect(activeField, activeDefinition)]));
  }

  components.push(separator());
  components.push(
    text(
      isConfigComplete(config)
        ? "Status: **sistema configurado**. Locadores ja podem cadastrar produtos e configurar Pix."
        : "Status: **configuracao pendente**. Complete todos os itens antes de liberar vendas."
    )
  );

  return container(components, isConfigComplete(config) ? colors.success : colors.primary);
}

export function buildConfigSavedCard(config, activeField) {
  return container(
    [
      text("## Configuracao atualizada"),
      separator(),
      text(`**${CONFIG_FIELDS[activeField].label}:** ${formatConfigValue(config, activeField)}`)
    ],
    colors.success
  );
}

function buildValueSelect(field, definition) {
  if (definition.kind === "role") {
    return roleSelect({
      customId: customIds.configValueSelect(field),
      placeholder: `Selecionar ${definition.label.toLowerCase()}`
    });
  }

  return channelSelect({
    customId: customIds.configValueSelect(field),
    placeholder: `Selecionar ${definition.label.toLowerCase()}`,
    channelTypes: definition.channelTypes
  });
}

function buildConfigSummary(config) {
  return Object.entries(CONFIG_FIELDS)
    .map(([field, definition]) => `**${definition.label}:** ${formatConfigValue(config, field)}`)
    .join("\n");
}
