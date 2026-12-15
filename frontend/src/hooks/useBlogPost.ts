import { useEffect, useState } from "react";
import { ApiError, blogPostApi } from "../api/blogPostApi";
import type { BlogPost } from "../types/blogPost";

type BlogPostState =
  | { status: "loading" }
  | { status: "success"; post: BlogPost }
  | { status: "not-found" }
  | { status: "error"; message: string };

export function useBlogPost(id: string) {
  const [state, setState] = useState<BlogPostState>({
    status: "loading",
  });

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPost() {
      setState({ status: "loading" });

      try {
        const post = await blogPostApi.getById(
          id,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setState({
            status: "success",
            post,
          });
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err instanceof ApiError && err.status === 404) {
          setState({ status: "not-found" });
          return;
        }

        setState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "Unable to retrieve the blog post.",
        });
      }
    }

    void loadPost();

    return () => controller.abort();
  }, [id, retryCount]);

  function retry() {
    setRetryCount((count) => count + 1);
  }

  return { state, retry };
}