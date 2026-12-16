export default function BlogPostSkeleton() {
  return (
    <div className="post-grid" role="status">
      <span className="sr-only">Loading blog posts...</span>

      {Array.from({ length: 6 }, (_, index) => (
        <div
          className="post-card skeleton-card"
          key={index}
          aria-hidden="true"
        >
          <div className="skeleton skeleton-date" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-short" />

          <div className="skeleton-author">
            <div className="skeleton skeleton-avatar" />
            <div className="skeleton skeleton-date" />
          </div>

          <div className="skeleton skeleton-footer" />
        </div>
      ))}
    </div>
  );
}