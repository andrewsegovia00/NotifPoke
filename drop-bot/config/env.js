import dotenv from 'dotenv';
dotenv.config();

const required = ['BESTBUY_API_KEY'];
const missing = required.filter(k => !process.env[k]);

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}\n` +
    `Copy .env.example to .env and fill in the values.`
  );
}

export const BESTBUY_API_KEY = process.env.BESTBUY_API_KEY;
export const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;
export const NTFY_TOPIC = process.env.NTFY_TOPIC;
export const AUTO_CHECKOUT = process.env.AUTO_CHECKOUT === 'true';
export const POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS ?? '30000', 10);
