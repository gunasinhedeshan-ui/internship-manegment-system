function PlaceholderPage({ title, description }) {
  return (
    <div className="content-page">
      <div className="page-heading">
        <span>InternFlow module</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <section className="empty-state">
        <h2>{title}</h2>
        <p>
          මෙම module එක ඊළඟ checkpoint එකේ backend API
          එකට connect කරනවා.
        </p>
      </section>
    </div>
  );
}

export default PlaceholderPage;