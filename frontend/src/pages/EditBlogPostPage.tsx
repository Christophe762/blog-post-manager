import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BlogPostForm from "../components/BlogPostForm";
import { blogPostApi } from "../api/blogPostApi";
import { useBlogPost } from "../hooks/useBlogPost";
import type { UpdateBlogPostRequest } from "../types/blogPost";

export default function EditBlogPostPage() {
  const { id } = useParams<{ id: string }>();

  return <EditBlogPost key={id} id={id ?? ""} />;
}

function EditBlogPost({ id }: { id: string }) {
  const navigate = useNavigate();
  const { state, retry } = useBlogPost(id);

  async function handleUpdate(values: UpdateBlogPostRequest) {
    const updatedPost = await blogPostApi.update(id, values);

    navigate(`/posts/${updatedPost.id}`, {
      replace: true,
    });
  }

  if (state.status === "loading") {
    return <p role="status">Loading blog post...</p>;
  }

  if (state.status === "not-found") {
    return (
      <div className="empty-state">
        <h1>Blog post not found</h1>
        <p>The post you are trying to edit does not exist.</p>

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
    <section className="form-page">
      <Link to={`/posts/${post.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to post
      </Link>

      <div className="page-heading">
        <h1>Edit blog post</h1>
        <p>Update the details and content of your blog post.</p>
      </div>

      <BlogPostForm
        key={post.id}
        initialValues={{
          title: post.title,
          author: post.author,
          content: post.content,
        }}
        submitLabel="Save changes"
        cancelTo={`/posts/${post.id}`}
        onSubmit={handleUpdate}
      />
    </section>
  );
}