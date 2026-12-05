import { useContext, useMemo, useState } from 'react'
import { ProductContext } from '../../context/ProductContext'
import groceryBanner from '../../assets/grocery-shop-banner.jpg'
import './StaffBillingPage.css'

function StaffBillingPage() {
  const { products, categories, setSales } = useContext(ProductContext)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState('')
const [customerPhone, setCustomerPhone] = useState('')
const [paymentMethod, setPaymentMethod] = useState('Cash')
const [saleMessage, setSaleMessage] = useState('')
const [completedSale, setCompletedSale] = useState(null)

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesCategory =
        selectedCategory === 'All' ||
        product.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [products, searchTerm, selectedCategory])

  function addToCart(product) {
    if (product.quantity <= 0) return

    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        if (existingItem.quantity >= product.quantity) {
          return previousCart
        }

        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...previousCart, { ...product, quantity: 1 }]
    })
  }

  function updateCartQuantity(productId, change) {
    setCart((previousCart) =>
      previousCart
        .map((item) => {
          if (item.id !== productId) return item

          const product = products.find(
            (product) => product.id === productId
          )

          const newQuantity = item.quantity + change

          if (newQuantity <= 0) return null
          if (newQuantity > product.quantity) return item

          return { ...item, quantity: newQuantity }
        })
        .filter(Boolean)
    )
  }

  function removeFromCart(productId) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== productId)
    )
  }

  const grandTotal = cart.reduce(
    (total, item) => total + item.sellingPrice * item.quantity,
    0
  )
  function handleCompleteSale() {
    if (cart.length === 0) {
      setSaleMessage('Please add products to the cart.')
      return
    }
  
    if (!customerName.trim()) {
      setSaleMessage('Please enter the customer name.')
      return
    }
  
    const saleDate = new Date()
  
    const invoice = {
      invoiceId: `INV-${Date.now()}`,
      shopName: 'Smart Shop',
      date: saleDate.toLocaleDateString(),
      time: saleDate.toLocaleTimeString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items: cart.map((item) => ({ ...item })),
      totalAmount: grandTotal,
      paymentMethod,
    }
  
    setCompletedSale(invoice)
    setSales((prevSales) => [invoice, ...prevSales])
    setSaleMessage('Sale completed successfully!')
  
    setCart([])
    setCustomerName('')
    setCustomerPhone('')
    setPaymentMethod('Cash')
  }
  return (
    <div className="staff-billing"
    style={{ backgroundImage:`url(${groceryBanner})`}}>

      <header className="staff-billing__header">
        
        <h1>Create a new customer bill</h1>
      </header>

      <div className="staff-billing__content">

        {/* Product Catalogue */}
        <section className="staff-billing__catalogue">
          <h2>Product Catalogue</h2>

          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <div className="staff-billing__products">
            {filteredProducts.map((product) => (
              <div className="staff-billing__product-card" key={product.id}>
                <h3>{product.name}</h3>

                <p>{product.category}</p>

                <p>₹{product.sellingPrice}</p>

                <p>Available Stock: {product.quantity}</p>

                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={product.quantity <= 0}
                >
                  {product.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <p>No products found.</p>
            )}
          </div>
        </section>

        {/* Shopping Cart */}
        <section className="staff-billing__cart">
          <h2>Shopping Cart</h2>
          <div className="staff-billing__customer-details">
  <h3>Customer Details</h3>

  <input
    type="text"
    placeholder="Customer Name *"
    value={customerName}
    onChange={(event) => setCustomerName(event.target.value)}
    required
  />

  <input
    type="tel"
    placeholder="Phone Number (Optional)"
    value={customerPhone}
    onChange={(event) => setCustomerPhone(event.target.value)}
  />
</div>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            cart.map((item) => (
              <div className="staff-billing__cart-item" key={item.id}>
                <h3>{item.name}</h3>

                <p>₹{item.sellingPrice}</p>

                <button
                  type="button"
                  onClick={() => updateCartQuantity(item.id, -1)}
                >
                  −
                </button>

                <span>{item.quantity}</span>

                <button
                  type="button"
                  onClick={() => updateCartQuantity(item.id, 1)}
                >
                  +
                </button>

                <p>
                  ₹{item.sellingPrice * item.quantity}
                </p>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
            <div className="staff-billing__payment">
  <h3>Payment Method</h3>

  <select
    value={paymentMethod}
    onChange={(event) => setPaymentMethod(event.target.value)}
  >
    <option value="Cash">Cash</option>
    <option value="UPI">UPI</option>
    <option value="Card">Card</option>
  </select>
</div>
          <div className="staff-billing__total">
            <h3>Grand Total: ₹{grandTotal.toFixed(2)}</h3>
          </div>
          <button
  type="button"
  className="staff-billing__complete-btn"
  onClick={handleCompleteSale}
>
  Complete Sale
</button>

{saleMessage && (
  <p className="staff-billing__message">
    {saleMessage}
  </p>
)}
        </section>

      </div>
      {completedSale && (
  <section className="staff-billing__invoice">
    <h2>Invoice</h2>

    <div>
      <h3>{completedSale.shopName}</h3>
      <p>Invoice ID: {completedSale.invoiceId}</p>
      <p>Date: {completedSale.date}</p>
      <p>Time: {completedSale.time}</p>
    </div>

    <hr />

    <h3>Customer Details</h3>
    <p>Name: {completedSale.customerName}</p>
    <p>
      Phone: {completedSale.customerPhone || 'Not provided'}
    </p>

    <hr />

    <h3>Purchased Items</h3>

    <table>
      <thead>
        <tr>
          <th>Product</th>
          <th>Quantity</th>
          <th>Price</th>
          <th>Total</th>
        </tr>
      </thead>

      <tbody>
        {completedSale.items.map((item) => (
          <tr key={item.id}>
            <td>{item.name}</td>
            <td>{item.quantity}</td>
            <td>₹{item.sellingPrice}</td>
            <td>₹{item.sellingPrice * item.quantity}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <h3>Total Amount: ₹{completedSale.totalAmount.toFixed(2)}</h3>

    <p>Payment Method: {completedSale.paymentMethod}</p>

    <button
      type="button"
      onClick={() => window.print()}
    >
      Print / Download Invoice
    </button>
  </section>
)}
    </div>
    
  )
  
     
  }

export default StaffBillingPage