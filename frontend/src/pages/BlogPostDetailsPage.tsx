import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { blogPostApi } from "../api/blogPostApi";
import { useBlogPost } from "../hooks/useBlogPost";
import ConfirmDialog from "../components/ConfirmDialog";

export default function BlogPostDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return <BlogPostDetails key={id} id={id ?? ""} />;
}

function BlogPostDetails({ id }: { id: string }) {
  const navigate = useNavigate();
  const { state, retry } = useBlogPost(id);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    if (deleting) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      await blogPostApi.delete(id);

      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete the blog post.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (state.status === "loading") {
    return <p role="status">Loading blog post...</p>;
  }

  if (state.status === "not-found") {
    return (
      <div className="empty-state">
        <h1>Blog post not found</h1>
        <p>This post may have been deleted or does not exist.</p>
        <Link to="/" className="button button-primary">
          Back to all posts
        </Link>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="error-state" role="alert">
        <h2>Unable to load blog post</h2>
        <p>{state.message}</p>
        <button className="button button-secondary" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  const { post } = state;

  return (
    <section className="details-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to all posts
      </Link>

      <article className="post-details">
        <header className="post-details-header">
          <div className="post-meta">
            <span>By {post.author}</span>

            <time dateTime={post.createdAt}>
              {new Date(post.createdAt).toLocaleDateString(
                undefined,
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                },
              )}
            </time>
          </div>

          <h1>{post.title}</h1>

          {post.updatedAt && (
            <p className="updated-at">
              Last updated:{" "}
              <time dateTime={post.updatedAt}>
                {new Date(post.updatedAt).toLocaleString()}
              </time>
            </p>
          )}

          <div className="details-actions">
            <Link
              to={`/posts/${post.id}/edit`}
              className="button button-secondary"
            >
              <Pencil size={16} aria-hidden="true" />
              Edit post
            </Link>

            <button
              type="button"
              className="button button-danger-outline"
              onClick={() => {
                setDeleteError(null);
                setConfirmOpen(true);
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete post
            </button>
          </div>
        </header>

        <div className="post-content">{post.content}</div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete blog post?"
        message={`Are you sure you want to delete "${post.title}"? This action cannot be undone.`}
        busy={deleting}
        error={deleteError}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}