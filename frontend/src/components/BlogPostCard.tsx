import { ArrowRight, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { BlogPost } from "../types/blogPost";

interface BlogPostCardProps {
  post: BlogPost;
  onDelete: (post: BlogPost) => void;
}

export default function BlogPostCard({
  post,
  onDelete,
}: BlogPostCardProps) {
  return (
    <article className="post-card">
      <div className="card-meta">
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleDateString(
            undefined,
            {
              year: "numeric",
              month: "short",
              day: "numeric",
            },
          )}
        </time>

        {post.updatedAt && (
          <span className="edited-label">Edited</span>
        )}
      </div>

      <h2>
        <Link to={`/posts/${post.id}`} className="card-title">
          {post.title}
        </Link>
      </h2>

      <p className="post-preview">{post.content}</p>

      <div className="card-author">
        <span className="author-avatar" aria-hidden="true">
          {post.author.charAt(0).toUpperCase()}
        </span>

        <span className="author-name">{post.author}</span>
      </div>

      <div className="card-actions">
        <Link
          to={`/posts/${post.id}`}
          className="read-link"
        >
          Read post
          <ArrowRight size={15} aria-hidden="true" />
        </Link>

        <div className="card-quick-actions">
          <Link
            to={`/posts/${post.id}/edit`}
            className="icon-button"
            aria-label={`Edit ${post.title}`}
            title="Edit post"
          >
            <Pencil size={17} aria-hidden="true" />
          </Link>

          <button
            type="button"
            className="icon-button icon-button-danger"
            onClick={() => onDelete(post)}
            aria-label={`Delete ${post.title}`}
            title="Delete post"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}