import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Plus } from "lucide-react";
import { blogPostApi } from "../api/blogPostApi";
import type { BlogPost } from "../types/blogPost";

export default function BlogPostListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setLoading(true);
      setError(null);

      try {
        const data = await blogPostApi.getAll(
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setPosts(data);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load blog posts.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPosts();

    return () => controller.abort();
  }, [retryCount]);

  return (
    <section>
      <div className="page-heading">
        <h1>All posts</h1>
        <p>Manage and organize your blog posts.</p>
      </div>

      {loading ? (
        <p role="status">Loading blog posts...</p>
      ) : error ? (
        <div className="error-state" role="alert">
          <h2>Unable to load posts</h2>
          <p>{error}</p>

          <button
            className="button button-secondary"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={40} aria-hidden="true" />
          <h2>No blog posts yet</h2>
          <p>Create your first blog post to get started.</p>

          <Link
            to="/posts/new"
            className="button button-primary"
          >
            <Plus size={18} aria-hidden="true" />
            Create a post
          </Link>
        </div>
      ) : (
        <>
          <p className="post-count">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </p>

          <div className="post-grid">
            {posts.map((post) => (
              <article className="post-card" key={post.id}>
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

                <h2>{post.title}</h2>

                <p className="post-preview">{post.content}</p>

                <p className="post-author">By {post.author}</p>

                <Link to={`/posts/${post.id}`}>
                  Read post
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}