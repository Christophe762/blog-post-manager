import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api/blogPostApi";
import type { CreateBlogPostRequest } from "../types/blogPost";

interface BlogPostFormProps {
  initialValues?: CreateBlogPostRequest;
  submitLabel: string;
  cancelTo: string;
  onSubmit: (values: CreateBlogPostRequest) => Promise<void>;
}

type FormErrors = Partial<
  Record<keyof CreateBlogPostRequest, string>
>;

const emptyValues: CreateBlogPostRequest = {
  title: "",
  content: "",
  author: "",
};

function validate(values: CreateBlogPostRequest): FormErrors {
  const errors: FormErrors = {};

  if (values.title.length < 3 || values.title.length > 200) {
    errors.title = "Title must contain between 3 and 200 characters.";
  }

  if (values.author.length < 2 || values.author.length > 100) {
    errors.author = "Author must contain between 2 and 100 characters.";
  }

  if (values.content.length < 1 || values.content.length > 20000) {
    errors.content = "Content must contain between 1 and 20,000 characters.";
  }

  return errors;
}

export default function BlogPostForm({
  initialValues = emptyValues,
  submitLabel,
  cancelTo,
  onSubmit,
}: BlogPostFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function updateField(
    field: keyof CreateBlogPostRequest,
    value: string,
  ) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    setSubmitError(null);

    const normalizedValues = {
      title: values.title.trim(),
      author: values.author.trim(),
      content: values.content.trim(),
    };

    const validationErrors = validate(normalizedValues);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit(normalizedValues);
    } catch (err) {
      if (err instanceof ApiError && err.problem?.errors) {
        const serverErrors: FormErrors = {};

        for (const [field, messages] of Object.entries(
          err.problem.errors,
        )) {
          const normalizedField = field.toLowerCase();

          if (
            normalizedField === "title" ||
            normalizedField === "author" ||
            normalizedField === "content"
          ) {
            serverErrors[normalizedField] = messages.join(" ");
          }
        }

        setErrors(serverErrors);
      }

      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to save the blog post.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="post-form"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
    >
      {submitError && (
        <div className="form-error-banner" role="alert">
          {submitError}
        </div>
      )}

      <fieldset disabled={submitting} className="form-fieldset">
        <div className="form-field">
          <label htmlFor="title">Title</label>

          <input
            id="title"
            name="title"
            value={values.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
            placeholder="Enter a blog post title"
            maxLength={200}
            required
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title ? "title-error" : "title-count"
            }
          />

          {errors.title && (
            <span id="title-error" className="field-error" role="alert">
              {errors.title}
            </span>
          )}

          <span id="title-count" className="character-count">
            {values.title.length}/200
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="author">Author</label>

          <input
            id="author"
            name="author"
            value={values.author}
            onChange={(event) =>
              updateField("author", event.target.value)
            }
            placeholder="Enter the author's name"
            maxLength={100}
            required
            aria-invalid={Boolean(errors.author)}
            aria-describedby={
              errors.author ? "author-error" : undefined
            }
          />

          {errors.author && (
            <span id="author-error" className="field-error" role="alert">
              {errors.author}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="content">Content</label>

          <textarea
            id="content"
            name="content"
            value={values.content}
            onChange={(event) =>
              updateField("content", event.target.value)
            }
            placeholder="Write your blog post..."
            rows={12}
            maxLength={20000}
            required
            aria-invalid={Boolean(errors.content)}
            aria-describedby={
              errors.content ? "content-error" : "content-count"
            }
          />

          {errors.content && (
            <span id="content-error" className="field-error" role="alert">
              {errors.content}
            </span>
          )}

          <span id="content-count" className="character-count">
            {values.content.length.toLocaleString()}/20,000
          </span>
        </div>
      </fieldset>

      <div className="form-actions">
        {submitting ? (
          <button
            type="button"
            className="button button-secondary"
            disabled
          >
            Cancel
          </button>
        ) : (
          <Link to={cancelTo} className="button button-secondary">
            Cancel
          </Link>
        )}

        <button
          type="submit"
          className="button button-primary"
          disabled={submitting}
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}