import { BESTBUY_API_KEY } from '../config/env.js';

const BASE = 'https://api.bestbuy.com/v1';

function normalize(product) {
  return {
    sku: String(product.sku),
    name: product.name,
    price: product.salePrice != null ? `$${product.salePrice.toFixed(2)}` : 'N/A',
    rawPrice: product.salePrice ?? null,
    inStock: product.inStoreAvailability || product.onlineAvailability || false,
    url: `https://www.bestbuy.com/site/${product.sku}.p`,
  };
}

async function fetchKeyword(keyword) {
  const query = encodeURIComponent(`search=${keyword}`);
  const fields = 'sku,name,salePrice,inStoreAvailability,onlineAvailability';
  const url = `${BASE}/products((${query}))?format=json&pageSize=20&show=${fields}&apiKey=${BESTBUY_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Best Buy keyword search failed: ${res.status} ${res.statusText}`);
  const data = await res.json();
  return (data.products ?? []).map(normalize);
}

async function fetchSkus(skus) {
  if (!skus || skus.length === 0) return [];
  const skuFilter = skus.map(s => `sku=${s}`).join('|');
  const fields = 'sku,name,salePrice,inStoreAvailability,onlineAvailability';
  const url = `${BASE}/products((${encodeURIComponent(skuFilter)}))?format=json&pageSize=${skus.length}&show=${fields}&apiKey=${BESTBUY_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Best Buy SKU fetch failed: ${res.status} ${res.statusText}`);
  const data = await res.json();
  return (data.products ?? []).map(normalize);
}

export async function pollBestBuy(keywords = [], watchedSkus = []) {
  const keywordResults = await Promise.all(keywords.map(fetchKeyword));
  const skuResults = await fetchSkus(watchedSkus);

  const seen = new Set();
  const combined = [];
  for (const item of [...keywordResults.flat(), ...skuResults]) {
    if (!seen.has(item.sku)) {
      seen.add(item.sku);
      combined.push(item);
    }
  }
  return combined;
}
