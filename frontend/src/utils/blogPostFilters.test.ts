import { describe, expect, it } from "vitest";
import { filterAndSortPosts } from "./blogPostFilters";
import type { BlogPost } from "../types/blogPost";

const posts: BlogPost[] = [
  {
    id: "1",
    title: "React Fundamentals",
    content: "Learning frontend development.",
    author: "Christophe",
    createdAt: "2026-12-10T10:00:00Z",
    updatedAt: null,
  },
  {
    id: "2",
    title: "Building APIs",
    content: "Working with ASP.NET Core.",
    author: "Alex",
    createdAt: "2026-12-15T10:00:00Z",
    updatedAt: null,
  },
  {
    id: "3",
    title: "Docker Essentials",
    content: "Deploying PostgreSQL containers.",
    author: "Sarah",
    createdAt: "2026-12-12T10:00:00Z",
    updatedAt: null,
  },
];

describe("filterAndSortPosts", () => {
  it("returns all posts when search is empty", () => {
    const result = filterAndSortPosts(posts, "", "newest");

    expect(result).toHaveLength(3);
  });

  it("searches by title", () => {
    const result = filterAndSortPosts(
      posts, "React", "newest",
    );

    expect(result.map((post) => post.id)).toEqual(["1"]);
  });

  it("searches by author", () => {
    const result = filterAndSortPosts(
      posts, "Alex", "newest",
    );

    expect(result.map((post) => post.id)).toEqual(["2"]);
  });

  it("searches by content", () => {
    const result = filterAndSortPosts(
      posts, "PostgreSQL", "newest",
    );

    expect(result.map((post) => post.id)).toEqual(["3"]);
  });

  it("ignores case and surrounding whitespace", () => {
    const result = filterAndSortPosts(
      posts, "  REACT  ", "newest",
    );

    expect(result.map((post) => post.id)).toEqual(["1"]);
  });

  it("returns an empty array when no posts match", () => {
    const result = filterAndSortPosts(
      posts, "nonexistent", "newest",
    );

    expect(result).toEqual([]);
  });

  it("sorts posts newest first", () => {
    const result = filterAndSortPosts(posts, "", "newest");

    expect(result.map((post) => post.id))
      .toEqual(["2", "3", "1"]);
  });

  it("sorts posts oldest first", () => {
    const result = filterAndSortPosts(posts, "", "oldest");

    expect(result.map((post) => post.id))
      .toEqual(["1", "3", "2"]);
  });

  it("sorts posts alphabetically by title", () => {
    const result = filterAndSortPosts(posts, "", "title");

    expect(result.map((post) => post.id))
      .toEqual(["2", "3", "1"]);
  });

  it("sorts posts alphabetically by author", () => {
    const result = filterAndSortPosts(posts, "", "author");

    expect(result.map((post) => post.id))
      .toEqual(["2", "1", "3"]);
  });

  it("does not mutate the original collection", () => {
    const originalIds = posts.map((post) => post.id);

    filterAndSortPosts(posts, "", "newest");

    expect(posts.map((post) => post.id))
      .toEqual(originalIds);
  });

  it("handles an empty collection", () => {
    expect(filterAndSortPosts([], "", "newest"))
      .toEqual([]);
  });
});