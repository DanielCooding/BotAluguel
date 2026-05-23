export function parseMoneyToCents(input) {
  const raw = String(input || "").trim().replace(/\s/g, "");

  if (!raw || !/^[0-9.,]+$/.test(raw)) {
    throw new Error("Valor invalido. Use exemplos como 10, 10.50 ou 10,50.");
  }

  const commaCount = (raw.match(/,/g) || []).length;
  const dotCount = (raw.match(/\./g) || []).length;
  const lastComma = raw.lastIndexOf(",");
  const lastDot = raw.lastIndexOf(".");
  const hasComma = lastComma !== -1;
  const hasDot = lastDot !== -1;

  let integerPart = raw;
  let decimalPart = "00";

  if (hasComma || hasDot) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const separatorCount = decimalSeparator === "," ? commaCount : dotCount;
    const lastSeparatorIndex = Math.max(lastComma, lastDot);
    const before = raw.slice(0, lastSeparatorIndex);
    const after = raw.slice(lastSeparatorIndex + 1);
    const otherSeparator = decimalSeparator === "," ? "." : ",";
    const hasOtherSeparator = raw.includes(otherSeparator);

    if (!after) {
      throw new Error("Valor invalido. Informe os centavos ou remova o separador.");
    }

    if (!hasOtherSeparator && separatorCount === 1 && after.length === 3) {
      integerPart = raw.replace(/[.,]/g, "");
    } else {
      if (after.length > 2) {
        throw new Error("Valor invalido. Use no maximo duas casas decimais.");
      }

      integerPart = before.replace(/[.,]/g, "");
      decimalPart = after.padEnd(2, "0");
    }
  }

  const cents = Number.parseInt(integerPart || "0", 10) * 100 + Number.parseInt(decimalPart, 10);

  if (!Number.isSafeInteger(cents) || cents <= 0) {
    throw new Error("Valor invalido. Informe um valor maior que zero.");
  }

  return cents;
}

export function formatMoney(cents) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(cents / 100);
}
