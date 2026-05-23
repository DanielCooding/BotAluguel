import { AttachmentBuilder } from "discord.js";
import QRCode from "qrcode";

export async function generatePixQrCodeAttachment({ pixKey, amountCents, receiverName, city = "SAO PAULO", txId }) {
  const payload = buildPixPayload({
    pixKey,
    amountCents,
    receiverName,
    city,
    txId
  });
  const filename = `pix-${sanitizeFilename(txId || "pagamento")}.png`;
  const buffer = await QRCode.toBuffer(payload, {
    errorCorrectionLevel: "M",
    margin: 2,
    scale: 8,
    type: "png"
  });

  return {
    attachment: new AttachmentBuilder(buffer, { name: filename }),
    filename,
    payload
  };
}

export function buildPixPayload({ pixKey, amountCents, receiverName, city = "SAO PAULO", txId }) {
  const normalizedPixKey = normalizePixKey(pixKey);
  const normalizedReceiverName = normalizePixText(receiverName, 25);
  const normalizedCity = normalizePixText(city || "SAO PAULO", 15);
  const normalizedTxId = normalizeTxId(txId || "***");
  const merchantAccountInfo = emv("00", "br.gov.bcb.pix") + emv("01", normalizedPixKey);
  const amount = (amountCents / 100).toFixed(2);
  const payloadWithoutCrc = [
    emv("00", "01"),
    emv("01", "11"),
    emv("26", merchantAccountInfo),
    emv("52", "0000"),
    emv("53", "986"),
    emv("54", amount),
    emv("58", "BR"),
    emv("59", normalizedReceiverName),
    emv("60", normalizedCity),
    emv("62", emv("05", normalizedTxId)),
    "6304"
  ].join("");

  return `${payloadWithoutCrc}${crc16(payloadWithoutCrc)}`;
}

function emv(id, value) {
  const content = String(value);
  return `${id}${content.length.toString().padStart(2, "0")}${content}`;
}

function normalizePixKey(value) {
  const raw = String(value || "").trim();
  const digits = raw.replace(/\D/g, "");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (emailPattern.test(raw)) {
    return raw.toLowerCase();
  }

  if (uuidPattern.test(raw)) {
    return raw.toLowerCase();
  }

  if (raw.startsWith("+") && digits.length >= 12) {
    return `+${digits}`;
  }

  if (digits.length === 11 || digits.length === 14) {
    return digits;
  }

  return raw;
}

function normalizeTxId(value) {
  return String(value || "***")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]/g, "")
    .trim()
    .slice(0, 25)
    || "***";
}

function normalizePixText(value, maxLength) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 .\-]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, maxLength)
    || "PIX";
}

function sanitizeFilename(value) {
  return String(value || "pagamento").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "pagamento";
}

function crc16(payload) {
  let crc = 0xffff;

  for (const char of payload) {
    crc ^= char.charCodeAt(0) << 8;

    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}
