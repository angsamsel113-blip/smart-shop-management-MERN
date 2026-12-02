import {useContext, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import groceryBanner from '../assets/grocery-shop-banner.jpg'
import {
  LOW_STOCK_PREVIEW_LIMIT,
  lowStockProducts,
} from '../data/lowStockData'
import { ProductContext } from '../context/ProductContext'
import './OwnerDashboard.css'

const MONTH_OPTIONS = [
  { key: '2026-09', label: 'September 2026' },
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-12', label: 'December 2026' },
]

/*
  Sample monthly summary for the Owner Dashboard cards.
  Replace MONTHLY_SUMMARY with API/backend data later;
  keep the same field names so the cards can stay unchanged.
*/
const MONTHLY_SUMMARY = {
  '2026-09': {
    totalProfit: '₹22,150',
    totalSales: '1,512',
    totalRevenue: '₹4,18,900',
    totalLoss: '₹4,280',
    profitNote: 'Selected month',
    salesNote: 'Transactions',
    revenueNote: 'Selected month',
    lossNote: 'Selected month',
  },
  '2026-10': {
    totalProfit: '₹25,640',
    totalSales: '1,684',
    totalRevenue: '₹4,55,200',
    totalLoss: '₹5,120',
    profitNote: 'Selected month',
    salesNote: 'Transactions',
    revenueNote: 'Selected month',
    lossNote: 'Selected month',
  },
  '2026-11': {
    totalProfit: '₹28,420',
    totalSales: '1,846',
    totalRevenue: '₹4,92,300',
    totalLoss: '₹3,960',
    profitNote: 'Selected month',
    salesNote: 'Transactions',
    revenueNote: 'Selected month',
    lossNote: 'Selected month',
  },
  '2026-12': {
    totalProfit: '₹31,980',
    totalSales: '2,014',
    totalRevenue: '₹5,28,750',
    totalLoss: '₹6,450',
    profitNote: 'Selected month',
    salesNote: 'Transactions',
    revenueNote: 'Selected month',
    lossNote: 'Selected month',
  },
}

const stockUpdates = [
  {
    id: 1,
    product: 'Basmati Rice 5kg',
    activity: 'Newly added',
    quantity: '+40',
    date: '04 Nov 2026',
    type: 'added',
  },
  {
    id: 2,
    product: 'Fresh Milk 1L',
    activity: 'Stock increased',
    quantity: '+120',
    date: '03 Nov 2026',
    type: 'increased',
  },
  {
    id: 3,
    product: 'Sunflower Oil 1L',
    activity: 'Sold',
    quantity: '-18',
    date: '03 Nov 2026',
    type: 'sold',
  },
  {
    id: 4,
    product: 'Toor Dal 1kg',
    activity: 'Stock decreased',
    quantity: '-22',
    date: '02 Nov 2026',
    type: 'decreased',
  },
  {
    id: 5,
    product: 'Whole Wheat Bread',
    activity: 'Newly added',
    quantity: '+60',
    date: '02 Nov 2026',
    type: 'added',
  },
  {
    id: 6,
    product: 'Sugar 1kg',
    activity: 'Sold',
    quantity: '-45',
    date: '01 Nov 2026',
    type: 'sold',
  },
  {
    id: 7,
    product: 'Coconut Oil 500ml',
    activity: 'Stock increased',
    quantity: '+90',
    date: '01 Nov 2026',
    type: 'increased',
  },
]

const WEEKDAY_BASE_SALES = [42, 58, 49, 71, 86, 95, 64]

function startOfWeek(date) {
  const result = new Date(date)
  const day = result.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  result.setDate(result.getDate() + mondayOffset)
  result.setHours(0, 0, 0, 0)
  return result
}

function formatChartDate(date) {
  const day = date.getDate()
  const month = date.toLocaleDateString('en-GB', { month: 'short' })
  return `${day} ${month}`
}

function formatWeekday(date) {
  return date.toLocaleDateString('en-GB', { weekday: 'short' })
}

function formatRangeLabel(start, end) {
  const startLabel = start.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const endLabel = end.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `${startLabel} – ${endLabel}`
}

function buildWeekSales(weekOffset) {
  const monday = startOfWeek(new Date())
  monday.setDate(monday.getDate() + weekOffset * 7)

  return WEEKDAY_BASE_SALES.map((base, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    const variance = ((weekOffset * 7 + index * 3) % 11) - 5
    const sales = Math.max(12, base + variance + weekOffset * 2)

    return {
      key: date.toISOString(),
      day: formatWeekday(date),
      dateLabel: formatChartDate(date),
      sales,
      date,
    }
  })
}

function OwnerDashboard() {
  const {products } = useContext(ProductContext)
  console.log("Dashboard products:",products)
  const [selectedMonth, setSelectedMonth] = useState('2026-11')
  const [weekOffset, setWeekOffset] = useState(0)

  const summary = MONTHLY_SUMMARY[selectedMonth]

  const summaryCards = useMemo(
    () => [
      {
        id: 'total-profit',
        label: 'Total Profit',
        value: summary.totalProfit,
        change: summary.profitNote,
        tone: 'profit',
      },
      {
        id: 'total-sales',
        label: 'Total Sales',
        value: summary.totalSales,
        change: summary.salesNote,
        tone: 'sales',
      },
      {
        id: 'total-revenue',
        label: 'Total Revenue',
        value: summary.totalRevenue,
        change: summary.revenueNote,
        tone: 'revenue',
      },
      {
        id: 'total-loss',
        label: 'Total Loss',
        value: summary.totalLoss,
        change: summary.lossNote,
        tone: 'loss',
      },
    ],
    [summary],
  )

  const weeklySales = useMemo(() => buildWeekSales(weekOffset), [weekOffset])
  const maxSales = Math.max(...weeklySales.map((item) => item.sales))
  const weekStart = weeklySales[0].date
  const weekEnd = weeklySales[6].date
  const lowStockPreview = products
  .filter((product) => product.quantity > 0 && product.quantity <= 5)
  .slice(0, LOW_STOCK_PREVIEW_LIMIT)

  return (
    <div className="owner-dashboard">
      <section className="shop-banner" aria-label="Grocery shop banner">
        <img
          src={groceryBanner}
          alt="Small local Kerala grocery shop interior with rice, pulses, spices and oil on shelves"
          className="shop-banner__image"
        />
      </section>

      <div className="owner-dashboard__main-row">
        <section className="panel summary-panel" aria-label="Summary metrics">
          <div className="panel__header panel__header--compact">
            <h2>Summary</h2>
            <label className="month-selector">
              <span className="month-selector__label">Month</span>
              <select
                className="month-selector__control"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                aria-label="Select month for summary data"
              >
                {MONTH_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="summary-cards">
            {summaryCards.map((card) => (
              <article
                key={card.id}
                className={`summary-card summary-card--${card.tone}`}
              >
                <p className="summary-card__label">{card.label}</p>
                <h3 className="summary-card__value">{card.value}</h3>
                <span className="summary-card__change">{card.change}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="panel stock-updates" aria-label="Recent stock updates">
          <div className="panel__header panel__header--compact">
            <h2>Recent Stock Updates</h2>
          </div>

          <div className="stock-table-wrap">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Activity</th>
                  <th>Qty</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stockUpdates.map((update) => (
                  <tr key={update.id}>
                    <td>{update.product}</td>
                    <td>
                      <span className={`activity-badge activity-badge--${update.type}`}>
                        {update.activity}
                      </span>
                    </td>
                    <td className={`quantity quantity--${update.type}`}>
                      {update.quantity}
                    </td>
                    <td>{update.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel sales-overview" aria-label="Weekly sales overview">
          <div className="panel__header panel__header--compact sales-header">
            <h2>Weekly Sales</h2>
            <div className="week-nav">
              <button
                type="button"
                className="week-nav__btn"
                onClick={() => setWeekOffset((offset) => offset - 1)}
                aria-label="Previous week"
              >
                Prev
              </button>
              <span className="week-nav__range">{formatRangeLabel(weekStart, weekEnd)}</span>
              <button
                type="button"
                className="week-nav__btn week-nav__btn--text"
                onClick={() => setWeekOffset((offset) => offset + 1)}
                aria-label="Next week"
              >
                Next
              </button>
            </div>
          </div>

          <div className="sales-chart" role="img" aria-label="Bar chart of weekly sales with dates">
            {weeklySales.map((item) => (
              <div key={item.key} className="sales-chart__bar-group">
                <div className="sales-chart__value">{item.sales}</div>
                <div className="sales-chart__track">
                  <div
                    className="sales-chart__bar"
                    style={{ height: `${(item.sales / maxSales) * 100}%` }}
                  />
                </div>
                <span className="sales-chart__label">
                  {item.day}, {item.dateLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel low-stock" aria-label="Low stock alerts">
        <div className="panel__header panel__header--compact">
          <h2>Low Stock</h2>
          <Link to="/owner/low-stock" className="low-stock__view-all">
            View All
          </Link>
        </div>

        <ul className="low-stock-list">
          {lowStockPreview.map((item) => (
            <li key={item.id} className="low-stock-item">
              <div className="low-stock-item__info">
                <strong>{item.name}</strong>
                <span>Min 5</span>
              </div>
              <span className="low-stock-item__qty">{item.quantity} left</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default OwnerDashboard
