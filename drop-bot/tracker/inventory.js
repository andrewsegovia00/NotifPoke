import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve('data');

function readSnapshot(retailer) {
  const file = path.join(DATA_DIR, `${retailer}.json`);
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function writeSnapshot(retailer, results) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${retailer}.json`);
  const map = Object.fromEntries(results.map(r => [r.sku, r]));
  fs.writeFileSync(file, JSON.stringify(map, null, 2));
}

function passesFilters(item, filters = {}) {
  if (filters.maxPrice != null && item.rawPrice > filters.maxPrice) return false;
  if (filters.titleMustInclude) {
    const lower = item.name.toLowerCase();
    const terms = [].concat(filters.titleMustInclude);
    if (!terms.every(t => lower.includes(t.toLowerCase()))) return false;
  }
  if (filters.titleMustExclude) {
    const lower = item.name.toLowerCase();
    const terms = [].concat(filters.titleMustExclude);
    if (terms.some(t => lower.includes(t.toLowerCase()))) return false;
  }
  return true;
}

export function detectChanges(retailer, freshResults, filters = {}) {
  const snapshot = readSnapshot(retailer);
  const changes = [];

  for (const item of freshResults) {
    if (!passesFilters(item, filters)) continue;
    const prev = snapshot[item.sku];

    if (!prev && item.inStock) {
      changes.push({ type: 'NEW_PRODUCT', item });
    } else if (prev && !prev.inStock && item.inStock) {
      changes.push({ type: 'BACK_IN_STOCK', item, prev });
    } else if (prev && prev.inStock && !item.inStock) {
      changes.push({ type: 'WENT_OOS', item, prev });
    } else if (prev && item.inStock && item.rawPrice !== prev.rawPrice) {
      changes.push({ type: 'IN_STOCK', item, prev });
    }
  }

  writeSnapshot(retailer, freshResults);
  return changes;
}
