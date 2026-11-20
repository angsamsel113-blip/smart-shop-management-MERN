/* Sample frontend data only — replace with API/backend later */

export const PRODUCT_CATEGORIES = [
  'Beverages',
  'Snacks & Biscuits',
  'Rice & Grains',
  'Dairy & Eggs',
  'Oils',
  'Spices & Masala',
  'Cleaning Products',
  'Personal Care',
  'Tea & Coffee',
  'Packaged Foods',
]

export const initialProducts = [
  {
    id: 1,
    name: 'Pepsi 750ml',
    category: 'Beverages',
    sellingPrice: 40,
    quantity: 24,
  },
  {
    id: 2,
    name: 'Coca Cola 750ml',
    category: 'Beverages',
    sellingPrice: 40,
    quantity: 18,
  },
  {
    id: 3,
    name: 'Parle-G Biscuits',
    category: 'Snacks & Biscuits',
    sellingPrice: 10,
    quantity: 8,
  },
  {
    id: 4,
    name: 'Amul Taaza Milk 1L',
    category: 'Dairy & Eggs',
    sellingPrice: 58,
    quantity: 12,
  },
  {
    id: 5,
    name: 'India Gate Basmati Rice 5kg',
    category: 'Rice & Grains',
    sellingPrice: 520,
    quantity: 15,
  },
  {
    id: 6,
    name: 'Fortune Sunflower Oil 1L',
    category: 'Oils',
    sellingPrice: 145,
    quantity: 6,
  },
  {
    id: 7,
    name: 'Maggi 2-Minute Noodles',
    category: 'Packaged Foods',
    sellingPrice: 14,
    quantity: 32,
  },
  {
    id: 8,
    name: 'Tata Tea Gold 250g',
    category: 'Tea & Coffee',
    sellingPrice: 165,
    quantity: 4,
  },
  {
    id: 9,
    name: 'Eastern Chicken Masala 100g',
    category: 'Spices & Masala',
    sellingPrice: 48,
    quantity: 20,
  },
  {
    id: 10,
    name: 'Vim Dishwash Liquid 500ml',
    category: 'Cleaning Products',
    sellingPrice: 99,
    quantity: 9,
  },
]

export function formatPrice(value) {
  const amount = Number(value)

  if (Number.isNaN(amount)) {
    return 'Not set'
  }

  return `₹${amount.toLocaleString('en-IN')}`
}

export function createEmptyProductForm() {
  return {
    name: '',
    category: '',
    sellingPrice: '',
    quantity: '',
  }
}
