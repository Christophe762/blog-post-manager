import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BlogPostForm from "../components/BlogPostForm";
import { blogPostApi } from "../api/blogPostApi";
import type { CreateBlogPostRequest } from "../types/blogPost";

export default function CreateBlogPostPage() {
  const navigate = useNavigate();

  async function handleCreate(values: CreateBlogPostRequest) {
    const post = await blogPostApi.create(values);

    navigate(`/posts/${post.id}`, {
      replace: true,
    });
  }

  return (
    <section className="form-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to all posts
      </Link>

      <div className="page-heading">
        <h1>Create blog post</h1>
        <p>Write and save a new blog post.</p>
      </div>

      <BlogPostForm
        submitLabel="Create post"
        cancelTo="/"
        onSubmit={handleCreate}
      />
    </section>
  );
}