/* Sample UI data only — not connected to a backend */

export const LOW_STOCK_PREVIEW_LIMIT = 5

export const lowStockProducts = [
  { id: 1, product: 'Eggs (Dozen)', stock: 8, threshold: 20 },
  { id: 2, product: 'Butter 500g', stock: 5, threshold: 15 },
  { id: 3, product: 'Tomato Ketchup 1kg', stock: 4, threshold: 12 },
  { id: 4, product: 'Green Tea Pack', stock: 6, threshold: 18 },
  { id: 5, product: 'Dishwash Liquid', stock: 3, threshold: 10 },
  { id: 6, product: 'Atta 5kg', stock: 7, threshold: 25 },
  { id: 7, product: 'Urad Dal 1kg', stock: 9, threshold: 20 },
  { id: 8, product: 'Curd 400g', stock: 4, threshold: 16 },
  { id: 9, product: 'Black Pepper 100g', stock: 2, threshold: 12 },
  { id: 10, product: 'Toothpaste 150g', stock: 6, threshold: 15 },
  { id: 11, product: 'Detergent Powder 1kg', stock: 5, threshold: 18 },
  { id: 12, product: 'Coconut Oil 1L', stock: 3, threshold: 14 },
]

export function getStockStatus(stock, threshold) {
  if (stock <= Math.ceil(threshold * 0.25)) {
    return 'Critical'
  }

  return 'Low'
}
