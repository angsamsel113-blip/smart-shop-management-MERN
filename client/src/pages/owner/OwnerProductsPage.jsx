import { useContext, useMemo, useState } from 'react'
import {
  
  createEmptyProductForm,
  formatPrice,
  
} from '../../data/productsData'
import { ProductContext } from '../../context/ProductContext'
import './OwnerProductsPage.css'

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function highlightMatch(text, query) {
  const trimmedQuery = query.trim()

  if (!trimmedQuery) {
    return text
  }

  const parts = text.split(new RegExp(`(${escapeRegExp(trimmedQuery)})`, 'gi'))

  return parts.map((part, index) => {
    const isMatch = part.toLowerCase() === trimmedQuery.toLowerCase()

    return isMatch ? (
      <mark key={`${part}-${index}`} className="products-page__match">
        {part}
      </mark>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    )
  })
}

function OwnerProductsPage() {
  const {products, setProducts,categories} = useContext(ProductContext)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const[isAddingExistingProduct,setIsAddingExistingProduct]= useState(false)
  const[selectedExistingProductId,setSelectedExistingProductId]= useState(null)
  const [formData, setFormData] = useState(createEmptyProductForm())
  const [formError, setFormError] = useState('')

  const activeSearch = searchQuery.trim()

  const filteredProducts = useMemo(() => {
    const query = activeSearch.toLowerCase()

    if (!query) {
      return products
    }

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query),
    )
  }, [products, activeSearch])
  const suggestedProducts = useMemo(() =>{
    const query=formData.name.trim().toLowerCase()
    if(!query || !formData.category){
      return[]
    }
    return products.filter((product) => product.name.toLowerCase().includes(query) && 
  product.category=== formData.category,)
  }, [products,formData.name,formData.category])

  const isEditing = editingId !== null

  function openAddModal() {
    setEditingId(null)
    setFormData(createEmptyProductForm())
    setFormError('')
    setIsModalOpen(true)
  }

  function openEditModal(product) {
    setEditingId(product.id)
    setFormData({
      name: product.name,
      category: product.category,
      sellingPrice: String(product.sellingPrice),
      quantity: String(product.quantity),
    })
    setFormError('')
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingId(null)
    setFormData(createEmptyProductForm())
    setFormError('')
  }
  function handleSelectProduct(product){
    setFormData((current) => ({
      ...current,
      name:product.name,
      category:product.category,
      sellingPrice: String(product.sellingPrice),
      
    }))
    setSelectedExistingProductId(product.id)
    setIsAddingExistingProduct(true)
    
  }


  function handleFormChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const name = formData.name.trim()
    const category = formData.category
    const sellingPrice = Number(formData.sellingPrice)
    const quantity = Number(formData.quantity)

    if (!name || !category || formData.sellingPrice === '' || formData.quantity === '') {
      setFormError('Please fill in all product details.')
      return
    }

    if (Number.isNaN(sellingPrice) || sellingPrice < 0) {
      setFormError('Enter a valid selling price.')
      return
    }

    if (Number.isNaN(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
      setFormError('Enter a valid whole-number quantity.')
      return
    }
    
    if (isAddingExistingProduct) {
      setProducts((current) =>
        current.map((product) =>
          product.id === selectedExistingProductId
            ? { ...product, quantity: product.quantity + quantity }
            : product,

        ),
      )
    
    
      closeModal()
      return
    }

    const duplicate = products.find(
      (product) =>
        product.id !== editingId &&
        product.name.toLowerCase() === name.toLowerCase() &&
        product.category === category,
    )

    if (duplicate) {
      setFormError('A product with this name already exists in the selected category.')
      return
    }

    if (isEditing) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name,
                category,
                sellingPrice,
                quantity,
              }
            : product,
        ),
      )
    } else {
      const nextId =
        products.reduce((maxId, product) => Math.max(maxId, product.id), 0) + 1

      setProducts((current) => [
        ...current,
        {
          id: nextId,
          name,
          category,
          sellingPrice,
          quantity,
        },
      ])
    }

    closeModal()
  }

  return (
    <section className="products-page" aria-label="Products">
      <header className="products-page__header">
        <h1>Products</h1>
        <p>Manage products in your shop</p>
      </header>

      <div className="products-page__toolbar">
        <label className="products-page__search">
          <span className="products-page__search-label">Search</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by product or category"
            aria-label="Search products"
          />
        </label>
        <button type="button" className="products-page__add-btn" onClick={openAddModal}>
          + Add Product
        </button>
      </div>

      <div className="products-page__table-wrap">
        <table className="products-page__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Selling Price</th>
              <th>Available Qty</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="products-page__empty">
                  No products match your search.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className={activeSearch ? 'products-page__row--match' : undefined}
                >
                  <td className="products-page__name">
                    {highlightMatch(product.name, activeSearch)}
                  </td>
                  <td>{highlightMatch(product.category, activeSearch)}</td>
                  <td>{formatPrice(product.sellingPrice)}</td>
                  <td>
                    <span className="products-page__qty">{product.quantity}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="products-page__edit-btn"
                      onClick={() => openEditModal(product)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen ? (
        <div className="products-modal" role="presentation" onClick={closeModal}>
          <div
            className="products-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="products-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="products-modal__header">
              <h2 id="products-modal-title">
                {isEditing ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                className="products-modal__close"
                onClick={closeModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form className="products-modal__form" onSubmit={handleSubmit}>
              <label className="products-modal__field">
                <span>Category</span>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
               <option key={category} value={category}>
                  {category}
                </option>
               ))}
                </select>
              </label>

              <label className="products-modal__field">
                <span>Product Name</span>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Enter product name"
                />
              </label>
              {formData.name.trim() && (
  <div className="product-suggestions">
    {suggestedProducts.length === 0 ? (
      <div className="product-suggestion-item">
        No existing product found
      </div>
    ) : (
      suggestedProducts.map((product) => (
        <div
          key={product.id}
          className="product-suggestion-item"
          onClick={() => handleSelectProduct(product)}
        >
          {product.name} (Existing product)
        </div>
      ))
    )}
  </div>
)}

              <label className="products-modal__field">
                <span>Selling Price (₹)</span>
                <input
                  type="number"
                  name="sellingPrice"
                  value={formData.sellingPrice}
                  onChange={handleFormChange}
                  placeholder="Enter selling price"
                  min="0"
                  step="0.01"
                />
              </label>

              <label className="products-modal__field">
                <span>Available Quantity</span>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  placeholder="Enter quantity"
                  min="0"
                  step="1"
                />
              </label>

              {formError ? <p className="products-modal__error">{formError}</p> : null}

              <div className="products-modal__actions">
                <button type="button" className="products-modal__cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="products-modal__save">
                  {isEditing ? 'Save Changes' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default OwnerProductsPage
