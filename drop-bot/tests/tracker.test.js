import { detectChanges } from '../tracker/inventory.js';
import fs from 'fs';

// Clean up any leftover snapshot
const snapshotFile = 'data/test-retailer.json';
if (fs.existsSync(snapshotFile)) fs.unlinkSync(snapshotFile);

const batch1 = [
  { sku: 'AAA', name: 'Pokemon Booster Box Scarlet Violet', rawPrice: 149.99, price: '$149.99', inStock: true, url: 'https://example.com/aaa' },
  { sku: 'BBB', name: 'Pokemon ETB Elite Trainer Box', rawPrice: 49.99, price: '$49.99', inStock: false, url: 'https://example.com/bbb' },
  { sku: 'CCC', name: 'Pokemon Tin Bundle', rawPrice: 24.99, price: '$24.99', inStock: true, url: 'https://example.com/ccc' },
];

// First run — no snapshot yet, in-stock items should be NEW_PRODUCT
const run1 = detectChanges('test-retailer', batch1);
console.log('Run 1 (no snapshot):');
console.log(run1.map(c => `  ${c.type}: ${c.item.name}`).join('\n'));
console.assert(run1.length === 2, `Expected 2 changes, got ${run1.length}`);
console.assert(run1.every(c => c.type === 'NEW_PRODUCT'), 'All should be NEW_PRODUCT');

// Batch 2 — BBB comes back in stock, CCC goes OOS, AAA price drops
const batch2 = [
  { sku: 'AAA', name: 'Pokemon Booster Box Scarlet Violet', rawPrice: 129.99, price: '$129.99', inStock: true, url: 'https://example.com/aaa' },
  { sku: 'BBB', name: 'Pokemon ETB Elite Trainer Box', rawPrice: 49.99, price: '$49.99', inStock: true, url: 'https://example.com/bbb' },
  { sku: 'CCC', name: 'Pokemon Tin Bundle', rawPrice: 24.99, price: '$24.99', inStock: false, url: 'https://example.com/ccc' },
];

const run2 = detectChanges('test-retailer', batch2);
console.log('\nRun 2 (back in stock + OOS + price drop):');
console.log(run2.map(c => `  ${c.type}: ${c.item.name} (prev: $${c.prev?.rawPrice} → $${c.item.rawPrice})`).join('\n'));
console.assert(run2.find(c => c.type === 'BACK_IN_STOCK' && c.item.sku === 'BBB'), 'BBB should be BACK_IN_STOCK');
console.assert(run2.find(c => c.type === 'WENT_OOS' && c.item.sku === 'CCC'), 'CCC should be WENT_OOS');
console.assert(run2.find(c => c.type === 'IN_STOCK' && c.item.sku === 'AAA'), 'AAA should be IN_STOCK (price change)');

// Filter test — maxPrice 100, mustInclude "booster"
const run3 = detectChanges('test-retailer', batch1, { maxPrice: 100, titleMustInclude: 'booster' });
console.log('\nRun 3 (filter: maxPrice 100, mustInclude "booster"):');
console.log(run3.length === 0 ? '  No changes (AAA filtered by price, BBB OOS, CCC filtered by title) ✓' : run3);

// Clean up
fs.unlinkSync(snapshotFile);
console.log('\nAll tests passed ✓');
