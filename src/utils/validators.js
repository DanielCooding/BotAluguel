export function normalizeOptionalUrl(value) {
  const trimmed = String(value || "").trim();

  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(trimmed);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("URL invalida.");
    }

    return url.toString();
  } catch {
    throw new Error("Imagem invalida. Informe uma URL http ou https.");
  }
}

export function cleanText(value, maxLength) {
  const text = String(value || "").trim();

  if (!text) {
    throw new Error("Campo obrigatorio vazio.");
  }

  return text.slice(0, maxLength);
}

export function sanitizeChannelName(name) {
  const normalized = String(name || "carrinho")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return normalized || "carrinho";
}
