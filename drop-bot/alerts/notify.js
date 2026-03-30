import { DISCORD_WEBHOOK_URL, NTFY_TOPIC } from '../config/env.js';

const BRAND_COLORS = {
  bestbuy: 0x0046BE,
  target: 0xCC0000,
  walmart: 0x0071CE,
  costco: 0xE31837,
  gamestop: 0x5A0F8F,
};

const TYPE_LABELS = {
  IN_STOCK: 'In Stock',
  BACK_IN_STOCK: 'Back in Stock',
  NEW_PRODUCT: 'New Product',
};

const TYPE_EMOJI = {
  IN_STOCK: '✅',
  BACK_IN_STOCK: '🔄',
  NEW_PRODUCT: '🆕',
};

async function sendDiscord(retailer, change) {
  if (!DISCORD_WEBHOOK_URL) return { skipped: true };

  const { item, prev } = change;
  const priceChanged = prev && item.rawPrice !== prev.rawPrice;
  const description = priceChanged
    ? `~~$${prev.rawPrice}~~ → **${item.price}**`
    : `**${item.price}**`;

  const payload = {
    embeds: [{
      title: item.name,
      url: item.url,
      description,
      color: BRAND_COLORS[retailer] ?? 0x888888,
      fields: [
        { name: 'Retailer', value: retailer.charAt(0).toUpperCase() + retailer.slice(1), inline: true },
        { name: 'SKU', value: String(item.sku), inline: true },
        { name: 'Status', value: `${TYPE_EMOJI[change.type] ?? ''} ${TYPE_LABELS[change.type] ?? change.type}`, inline: true },
      ],
      timestamp: new Date().toISOString(),
    }],
  };

  const res = await fetch(DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(`Discord webhook failed: ${res.status} ${await res.text()}`);
  return { ok: true };
}

async function sendNtfy(retailer, change) {
  if (!NTFY_TOPIC) return { skipped: true };

  const { item } = change;
  const label = TYPE_LABELS[change.type] ?? change.type;
  const emoji = TYPE_EMOJI[change.type] ?? '';
  const title = `${label} - ${retailer.charAt(0).toUpperCase() + retailer.slice(1)}`;
  const message = `${emoji} ${item.name}\n${item.price}\n${item.url}`;

  const res = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: 'POST',
    headers: {
      'Title': title,
      'Priority': 'high',
      'Tags': 'shopping,bell',
      'Content-Type': 'text/plain',
      'Click': item.url,
    },
    body: message,
  });

  if (!res.ok) throw new Error(`ntfy failed: ${res.status} ${await res.text()}`);
  return { ok: true };
}

export async function sendAlert(retailer, change) {
  if (change.type === 'WENT_OOS') return;

  const results = await Promise.allSettled([
    sendDiscord(retailer, change),
    sendNtfy(retailer, change),
  ]);

  for (const [channel, result] of [['discord', results[0]], ['ntfy', results[1]]]) {
    if (result.status === 'rejected') {
      console.error(`[alerts] ${channel} error:`, result.reason.message);
    } else if (result.value?.ok) {
      console.log(`[alerts] ${channel} sent for ${change.type}: ${change.item.name}`);
    }
  }
}
