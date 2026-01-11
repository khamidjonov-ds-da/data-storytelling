export function generateEcommerceData(count: number = 1000): Record<string, unknown>[] {
  const categories = ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books', 'Toys'];
  const regions = ['North', 'South', 'East', 'West', 'Central'];
  const channels = ['Online', 'In-Store', 'Mobile App'];
  const statuses = ['Completed', 'Pending', 'Refunded', 'Cancelled'];

  const data: Record<string, unknown>[] = [];
  const startDate = new Date('2023-01-01');
  const endDate = new Date('2023-12-31');
  const dateRange = endDate.getTime() - startDate.getTime();

  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    const seed = i + 1;
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed * 2);
    const r3 = seededRandom(seed * 3);
    const r4 = seededRandom(seed * 4);
    const r5 = seededRandom(seed * 5);
    const r6 = seededRandom(seed * 6);
    const r7 = seededRandom(seed * 7);
    const r8 = seededRandom(seed * 8);
    const r9 = seededRandom(seed * 9);
    const r10 = seededRandom(seed * 10);

    const orderDate = new Date(startDate.getTime() + r1 * dateRange);
    const category = categories[Math.floor(r2 * categories.length)];

    const basePrices: Record<string, number> = {
      Electronics: 200,
      Clothing: 40,
      'Home & Garden': 80,
      Sports: 60,
      Books: 15,
      Toys: 25,
    };

    const priceMultipliers: Record<string, number> = {
      Electronics: 800,
      Clothing: 160,
      'Home & Garden': 400,
      Sports: 300,
      Books: 50,
      Toys: 100,
    };

    const basePrice = basePrices[category] + r3 * priceMultipliers[category];
    const quantity = Math.floor(1 + r4 * 5);
    const discount = r5 < 0.3 ? r6 * 0.25 : 0;
    const region = regions[Math.floor(r7 * regions.length)];

    const statusWeights = [0.7, 0.15, 0.1, 0.05];
    let statusIdx = 0;
    let cumWeight = 0;
    for (let j = 0; j < statusWeights.length; j++) {
      cumWeight += statusWeights[j];
      if (r8 < cumWeight) {
        statusIdx = j;
        break;
      }
    }

    data.push({
      order_id: `ORD-${String(i + 1).padStart(6, '0')}`,
      order_date: orderDate.toISOString().split('T')[0],
      customer_id: `CUST-${String(Math.floor(r9 * 500) + 1).padStart(4, '0')}`,
      category,
      product_name: `${category} Product ${Math.floor(r10 * 100) + 1}`,
      quantity,
      unit_price: Math.round(basePrice * 100) / 100,
      discount_percent: Math.round(discount * 100),
      total_amount: Math.round(basePrice * quantity * (1 - discount) * 100) / 100,
      region,
      sales_channel: channels[Math.floor(seededRandom(seed * 11) * channels.length)],
      status: statuses[statusIdx],
      customer_rating: seededRandom(seed * 12) < 0.8 ? Math.floor(3 + seededRandom(seed * 13) * 3) : null,
      is_repeat_customer: seededRandom(seed * 14) > 0.4,
    });
  }

  return data;
}

export const SAMPLE_DATA = generateEcommerceData(1000);
