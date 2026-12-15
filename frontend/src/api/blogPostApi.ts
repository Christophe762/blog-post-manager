import type {
  BlogPost,
  CreateBlogPostRequest,
  UpdateBlogPostRequest,
  ProblemDetails,
} from "../types/blogPost";

const BASE_URL = "/api/blogposts";

export class ApiError extends Error {
  readonly status: number;
  readonly problem?: ProblemDetails;

  constructor(
    message: string,
    status: number,
    problem?: ProblemDetails,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const headers = new Headers(options?.headers);

  headers.set("Accept", "application/json");

  if (options?.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const problem: ProblemDetails | undefined =
      await response.json().catch(() => undefined);

    throw new ApiError(
      problem?.detail ??
        problem?.title ??
        `Request failed with status ${response.status}`,
      response.status,
      problem,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const blogPostApi = {
  getAll(signal?: AbortSignal): Promise<BlogPost[]> {
    return request<BlogPost[]>(BASE_URL, { signal });
  },

  getById(
    id: string,
    signal?: AbortSignal,
  ): Promise<BlogPost> {
    return request<BlogPost>(
      `${BASE_URL}/${encodeURIComponent(id)}`,
      { signal },
    );
  },

  create(data: CreateBlogPostRequest): Promise<BlogPost> {
    return request<BlogPost>(BASE_URL, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(
    id: string,
    data: UpdateBlogPostRequest,
  ): Promise<BlogPost> {
    return request<BlogPost>(
      `${BASE_URL}/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );
  },

  delete(id: string): Promise<void> {
    return request<void>(
      `${BASE_URL}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
  },
};