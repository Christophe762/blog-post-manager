import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Plus, SearchX, AlertCircle } from "lucide-react";

import { ApiError, blogPostApi } from "../api/blogPostApi";
import BlogPostCard from "../components/BlogPostCard";
import BlogPostToolbar from "../components/BlogPostToolbar";
import BlogPostSkeleton from "../components/BlogPostSkeleton";
import ConfirmDialog from "../components/ConfirmDialog";

import {
  filterAndSortPosts,
  type SortOption,
} from "../utils/blogPostFilters";

import type { BlogPost } from "../types/blogPost";

export default function BlogPostListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const [postToDelete, setPostToDelete] =
    useState<BlogPost | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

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
        if (controller.signal.aborted) return;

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

  const visiblePosts = useMemo(
    () => filterAndSortPosts(posts, search, sort),
    [posts, search, sort],
  );

  function requestDelete(post: BlogPost) {
    setDeleteError(null);
    setSuccessMessage(null);
    setPostToDelete(post);
  }

  function cancelDelete() {
    if (deleting) return;

    setPostToDelete(null);
    setDeleteError(null);
  }

  async function handleDelete() {
    if (!postToDelete || deleting) return;

    const selectedPost = postToDelete;

    setDeleting(true);
    setDeleteError(null);

    try {
      await blogPostApi.delete(selectedPost.id);

      setPosts((previous) =>
        previous.filter(
          (post) => post.id !== selectedPost.id,
        ),
      );

      setPostToDelete(null);
      setSuccessMessage("Blog post deleted successfully.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setPosts((previous) =>
          previous.filter(
            (post) => post.id !== selectedPost.id,
          ),
        );

        setPostToDelete(null);
        setSuccessMessage("This blog post was already deleted.");
      } else {
        setDeleteError(
          err instanceof Error
            ? err.message
            : "Unable to delete the blog post.",
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <h1>All posts</h1>
        <p>Your ideas, organized in one place.</p>
      </div>

      {successMessage && (
        <div className="success-banner" role="status">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <BlogPostSkeleton />
      ) : error ? (
        <div className="error-state" role="alert">
          <AlertCircle size={40} aria-hidden="true" />

          <h2>Unable to load posts</h2>
          <p>{error}</p>

          <button
            className="button button-secondary"
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
          >
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BookOpen size={30} aria-hidden="true" />
          </div>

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
          <BlogPostToolbar
            search={search}
            sort={sort}
            onSearchChange={setSearch}
            onSortChange={setSort}
          />

          <p className="post-count" role="status">
            Showing {visiblePosts.length} of {posts.length}{" "}
            {posts.length === 1 ? "post" : "posts"}
          </p>

          {visiblePosts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <SearchX size={30} aria-hidden="true" />
              </div>

              <h2>No matching posts</h2>
              <p>Try a different search term.</p>

              <button
                className="button button-secondary"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="post-grid">
              {visiblePosts.map((post) => (
                <BlogPostCard
                  key={post.id}
                  post={post}
                  onDelete={requestDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={postToDelete !== null}
        title="Delete blog post?"
        message={`Are you sure you want to delete "${postToDelete?.title ?? ""}"? This action cannot be undone.`}
        busy={deleting}
        error={deleteError}
        onConfirm={() => void handleDelete()}
        onCancel={cancelDelete}
      />
    </section>
  );
}