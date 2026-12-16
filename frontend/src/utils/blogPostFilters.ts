import type { BlogPost } from "../types/blogPost";

export type SortOption =
  | "newest"
  | "oldest"
  | "title"
  | "author";

export function filterAndSortPosts(
  posts: readonly BlogPost[],
  search: string,
  sort: SortOption,
): BlogPost[] {
  const query = search.trim().toLowerCase();

  const filteredPosts = posts.filter((post) => {
    if (!query) return true;

    return (
      post.title.toLowerCase().includes(query) ||
      post.author.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query)
    );
  });

  return filteredPosts.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return (
          Date.parse(a.createdAt) -
          Date.parse(b.createdAt)
        );

      case "title":
        return a.title.localeCompare(b.title);

      case "author":
        return a.author.localeCompare(b.author);

      case "newest":
      default:
        return (
          Date.parse(b.createdAt) -
          Date.parse(a.createdAt)
        );
    }
  });
}