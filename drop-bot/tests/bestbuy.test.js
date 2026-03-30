import { pollBestBuy } from '../pollers/bestbuy.js';

console.log('Polling Best Buy for "pokemon booster box"...\n');

try {
  const results = await pollBestBuy(['pokemon booster box']);
  if (results.length === 0) {
    console.log('No results returned.');
  } else {
    console.log(`Got ${results.length} results. First 3:\n`);
    results.slice(0, 3).forEach((item, i) => {
      console.log(`[${i + 1}] ${item.name}`);
      console.log(`    SKU: ${item.sku}`);
      console.log(`    Price: ${item.price}`);
      console.log(`    In Stock: ${item.inStock}`);
      console.log(`    URL: ${item.url}`);
      console.log();
    });
  }
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}
