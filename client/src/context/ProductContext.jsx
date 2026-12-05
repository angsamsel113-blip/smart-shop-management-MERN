import { createContext, useState } from 'react'
import { initialProducts } from '../data/productsData'

const initialCategories = [
  'Beverages',
  'Snacks & Biscuits',
  'Rice & Grains',
  'Dairy & Eggs',
  'Oils',
  'Spices & Masala',
  'Cleaning Products',
  'Personal Care',
  'Tea & Coffee',
  'Packaged Foods'
]

export const ProductContext = createContext()

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(initialProducts)
  const [categories, setCategories] = useState(initialCategories)
  const [sales, setSales] = useState([])

  return (
    <ProductContext.Provider
      value={{ products, setProducts, categories, setCategories, sales, setSales }}
    >
      {children}
    </ProductContext.Provider>
  )
}