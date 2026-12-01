import { createContext, useState } from 'react'
import { initialProducts } from '../data/productsData'

export const ProductContext = createContext()

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(initialProducts)

  return (
    <ProductContext.Provider value={{ products, setProducts }}>
      {children}
    </ProductContext.Provider>
  )
}