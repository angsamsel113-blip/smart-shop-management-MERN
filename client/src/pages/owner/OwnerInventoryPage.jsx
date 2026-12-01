import { useContext, useState } from 'react'
import './OwnerInventoryPage.css'
import  { ProductContext } from '../../context/ProductContext'

const LOW_STOCK_LIMIT = 5
const EXPIRY_WARNING_DAYS = 30

function isBatchExpired(batch) {
  if (!batch.expiryDate || batch.quantity <= 0) {
    return false
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expiryDate = new Date(batch.expiryDate)
  expiryDate.setHours(0, 0, 0, 0)

  return expiryDate < today
}
function getNearestExpiry(batches = []) {
  const validBatches = batches.filter(
    (batch) => batch.quantity > 0 && batch.expiryDate
  )

  if (validBatches.length === 0) {
    return '—'
  }

  const nearestBatch = validBatches.reduce((nearest, batch) =>
    batch.expiryDate < nearest.expiryDate ? batch : nearest
  )

  return nearestBatch.expiryDate
}

function getStockStatus(product) {
  const batches = product.batches || []

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expiredBatches = batches.filter(
    (batch) =>
      batch.quantity > 0 &&
      batch.expiryDate &&
      new Date(batch.expiryDate) < today
  )

  if (expiredBatches.length > 0) {
    return 'Expired'
  }

  const activeBatches = batches.filter(
    (batch) =>
      batch.quantity > 0 &&
      batch.expiryDate &&
      new Date(batch.expiryDate) >= today
  )

  const stock = batches.length > 0
    ? activeBatches.reduce((total, batch) => total + batch.quantity, 0)
    : product.quantity

  if (stock <= 0) {
    return 'Out of Stock'
  }

  if (stock <= LOW_STOCK_LIMIT) {
    return 'Low Stock'
  }

  const nearestExpiry = getNearestExpiry(activeBatches)

  if (nearestExpiry !== '—') {
    const expiryDate = new Date(nearestExpiry)
    expiryDate.setHours(0, 0, 0, 0)

    const daysLeft = Math.ceil(
      (expiryDate - today) / (1000 * 60 * 60 * 24)
    )

    if (daysLeft <= EXPIRY_WARNING_DAYS) {
      return 'Expiring Soon'
    }
  }

  return 'In Stock'
}
function OwnerInventoryPage() {
  const {products, setProducts} = useContext(ProductContext)
  const [isAddStockModalOpen,setIsAddStockModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  function handleAddStock(event) {
    event.preventDefault()
  
    const formData = new FormData(event.target)
  
    const productId = Number(formData.get('product'))
    const quantity = Number(formData.get('quantity'))
    const receivedDate = formData.get('receivedDate')
    const expiryDate = formData.get('expiryDate')
    const purchasePrice = Number(formData.get('purchasePrice'))
   
  if (!productId || !quantity || quantity <= 0 || !Number.isInteger(quantity) || !receivedDate || !expiryDate || purchasePrice < 0) {
      alert('Please fill all fields correctly')
      return
    }
  
    if (expiryDate < receivedDate) {
      alert('Expiry date cannot be before received date')
      return
    }
  
    const newBatch = {
      id: Date.now(),
      quantity,
      receivedDate,
      expiryDate,
      purchasePrice,
    }
  
    setProducts((previousProducts) =>
      previousProducts.map((product) =>
        product.id === productId
          ? {
              ...product,
              quantity: product.quantity + quantity,
              batches: [...(product.batches || []), newBatch],
            }
          : product
      )
    )
  
    setIsAddStockModalOpen(false)
  }
  function handleWriteOff(batchId) {
    const confirmed = window.confirm(
      'Are you sure you want to write off this expired stock?'
    )
  
    if (!confirmed) return
  
    setProducts((previousProducts) =>
      previousProducts.map((product) => {
        if (product.id !== selectedProduct.id) {
          return product
        }
  
        const updatedBatches = product.batches.map((batch) =>
          batch.id === batchId
            ? {
                ...batch,
                quantity: 0,
                writtenOffQuantity: batch.quantity,
                writeOffDate: new Date().toISOString().split('T')[0],
                writeOffLoss: batch.quantity * batch.purchasePrice,
              }
            : batch
        )
  
        return {
          ...product,
          quantity: updatedBatches.reduce(
            (total, batch) => total + batch.quantity,
            0
          ),
          batches: updatedBatches,
        }
      })
    )
  
    setSelectedProduct((previousProduct) => ({
      ...previousProduct,
      batches: previousProduct.batches.map((batch) =>
        batch.id === batchId
          ? {
              ...batch,
              quantity: 0,
              writtenOffQuantity: batch.quantity,
              writeOffDate: new Date().toISOString().split('T')[0],
              writeOffLoss: batch.quantity * batch.purchasePrice,
            }
          : batch
      ),
    }))
  }
  return (
    
    <section className="inventory-page">
      <header className="inventory-page__header">
        <h1>Inventory</h1>
        <p>Manage your shop stock and batches</p>
      </header>
     
      <div className="inventory-page__toolbar">
         
        <button
          type="button"
          className="inventory-page__add-btn"
          onClick={()=>setIsAddStockModalOpen(true)
            
          }
        >
          + Add Stock
        </button>
        
      </div>
      {isAddStockModalOpen && (
  <div className="inventory-modal-overlay">
    <div className="inventory-modal">
      <h2>Add Stock</h2>
      <form onSubmit={handleAddStock}>
      <div className="inventory-form-group">
  <label htmlFor="product">Product</label>

  <select id="product" name="product" defaultValue="" required>
    <option value="" disabled>
      Select a product
    </option>

    {products.map((product) => (
      <option key={product.id} value={product.id}>
        {product.name}
      </option>
    ))}
  </select>
</div>
<div className="inventory-form-group">
  <label htmlFor="quantity">Quantity</label>

  <input
    type="number"
    id="quantity"
    name="quantity"
    placeholder="Enter quantity"
    min="1"
    required
  />
</div>
<div className="inventory-form-group">
  <label htmlFor="receivedDate">Received Date</label>
  <input
    type="date"
    id="receivedDate"
    name="receivedDate"
    required
  />
</div>

<div className="inventory-form-group">
  <label htmlFor="expiryDate">Expiry Date</label>
  <input
    type="date"
    id="expiryDate"
    name="expiryDate"
    required
  />
</div>

<div className="inventory-form-group">
  <label htmlFor="purchasePrice">Purchase Price per Unit (₹)</label>
  <input
    type="number"
    id="purchasePrice"
    name="purchasePrice"
    placeholder="Enter purchase price"
    min="0"
    step="0.01"
    required
  />
</div>

      <button
        type="button"
        onClick={() => setIsAddStockModalOpen(false)}
      >
        Cancel
      </button>
      <button type='submit'>
         Save Stock
      </button>
      </form>
    </div>
  </div>
)}
      <div className="inventory-page__table-wrap">
        <table className="inventory-page__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Available Stock</th>
              <th>Stock Status</th>
              <th>Nearest Expiry</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
  {products.map((product) => (
    <tr key={product.id}>
      <td>{product.name}</td>
      <td>{product.category}</td>
      <td>{product.quantity}</td>
      <td>
  <span
    className={`stock-status stock-status--${getStockStatus(product)
      .toLowerCase()
      .replaceAll(' ', '-')}`}
  >
    {getStockStatus(product)}
  </span>
  </td>
      <td>{getNearestExpiry(product.batches)}</td>
      <td>
        <button type="button" onClick={() =>setSelectedProduct(product)}>View</button>
      </td>
    </tr>
  ))}

          </tbody>
        </table>
      </div>
      {selectedProduct && (
  <div className="inventory-modal-overlay">
    <div className="inventory-modal">
     
  <h2>{selectedProduct.name} - Batch Details</h2>
    {selectedProduct.batches && selectedProduct.batches.length > 0 ? (
  <div className="batch-list">
    {selectedProduct.batches.map((batch, index) => (
      <div className="batch-card" key={batch.id}>
        <h3>Batch - {index + 1}</h3>

        <p>Quantity: {batch.quantity}</p>

        <p>Received Date: {batch.receivedDate}</p>

        <p>Expiry Date: {batch.expiryDate}</p>

        <p>Purchase Price: ₹{batch.purchasePrice}</p>
        {isBatchExpired(batch) && (
  <button
    type="button"
    onClick={() => handleWriteOff(batch.id)}
  >
    Write Off
  </button>
)}

{batch.writtenOffQuantity > 0 && (
  <p>
    Written Off: {batch.writtenOffQuantity} units
    <br />
    Write Off Date: {batch.writeOffDate}
    <br />
    Loss: ₹{batch.writeOffLoss}
  </p>
)}
      </div>
    ))}
  </div>
) : (
  <p>No batches available for this product.</p>
)}
      <button
        type="button"
        onClick={() => setSelectedProduct(null)}
      >
        Close
      </button>
    </div>
  </div>
)}
    </section>
  )
}

export default OwnerInventoryPage