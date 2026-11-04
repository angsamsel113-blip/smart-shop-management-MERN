function PlaceholderPage({ title, description }) {
  return (
    <section className="placeholder-page" aria-label={title}>
      <div className="placeholder-page__card">
        <h1>{title}</h1>
        <p>
          {description ||
            'This page is not implemented yet. It is a placeholder for future UI and features.'}
        </p>
      </div>
    </section>
  )
}

export default PlaceholderPage
