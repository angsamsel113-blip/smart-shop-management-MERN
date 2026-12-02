import { useContext, useState } from 'react'
import { ProductContext } from '../../context/ProductContext'
import './OwnerCategoriesPage.css'

function OwnerCategoriesPage() {
  const { products, categories, setCategories } = useContext(ProductContext)

  const [showForm, setShowForm] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const getProductCount = (categoryName) => {
    return products.filter(
      (product) => product.category === categoryName
    ).length
  }
  const handleAddCategory = () => {
    setShowForm(true)
  }
  
  const handleSaveCategory = () => {
    const trimmedName = categoryName.trim()
  
    if (!trimmedName) {
      alert('Please enter a category name.')
      return
    }
  
    const isDuplicate = categories.some(
      (category) => category.toLowerCase() === trimmedName.toLowerCase()
    )
  
    if (isDuplicate) {
      alert('This category already exists.')
      return
    }
  
    setCategories([...categories, trimmedName])
    setCategoryName('')
    setShowForm(false)
  }
  
  const handleCancelCategory = () => {
    setCategoryName('')
    setShowForm(false)
  }
  return (
    <div className="categories-page">
    <header className="section-header">
      <h2>Categories</h2>
      <p>Manage product categories</p>
    </header>
  
    <div className="section-toolbar section-toolbar--end">
      <button
        type="button"
        className="btn btn--primary"
        onClick={handleAddCategory}
      >
        + Add Category
      </button>
    </div>
  
    {showForm && (
      <div className="categories-page__form">
        <div className="panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>Add Category</h3>
  
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label htmlFor="category-name">Category Name</label>
              <input
                type="text"
                id="category-name"
                placeholder="Enter category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                autoFocus
              />
            </div>
  
            <div>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleSaveCategory}
              >
                Save Category
              </button>
  
              <button
                type="button"
                className="btn"
                onClick={handleCancelCategory}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  
    <div className="table-wrap section-table">
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Products</th>
          </tr>
        </thead>
  
        <tbody>
          {categories.map((category) => (
            <tr key={category}>
              <td>{category}</td>
              <td>{getProductCount(category)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  )
}

export default OwnerCategoriesPage