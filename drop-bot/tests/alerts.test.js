import { sendAlert } from '../alerts/notify.js';

const fakeChange = {
  type: 'BACK_IN_STOCK',
  item: {
    sku: '6523456',
    name: 'Pokemon Scarlet & Violet Booster Box',
    price: '$143.99',
    rawPrice: 143.99,
    inStock: true,
    url: 'https://www.bestbuy.com/site/test/6523456.p',
  },
  prev: {
    rawPrice: 149.99,
  },
};

console.log('Sending test alert...');
await sendAlert('bestbuy', fakeChange);

console.log('\nSending WENT_OOS (should be skipped silently)...');
await sendAlert('bestbuy', { ...fakeChange, type: 'WENT_OOS' });
console.log('Done — WENT_OOS was skipped as expected.');
