export interface BlogPost {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateBlogPostRequest {
  title: string;
  content: string;
  author: string;
}

export interface UpdateBlogPostRequest {
  title: string;
  content: string;
  author: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}