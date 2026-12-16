import { Search, X, ArrowDownUp } from "lucide-react";
import type { SortOption } from "../utils/blogPostFilters";

interface BlogPostToolbarProps {
  search: string;
  sort: SortOption;
  onSearchChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
}

export default function BlogPostToolbar({
  search,
  sort,
  onSearchChange,
  onSortChange,
}: BlogPostToolbarProps) {
  return (
    <div className="post-toolbar">
      <div className="search-field">
        <Search size={19} aria-hidden="true" />

        <input
          type="search"
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search by title, author or content..."
          aria-label="Search blog posts"
        />

        {search && (
          <button
            type="button"
            className="clear-search"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            <X size={17} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="sort-field">
        <ArrowDownUp size={17} aria-hidden="true" />

        <select
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as SortOption)
          }
          aria-label="Sort blog posts"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title A–Z</option>
          <option value="author">Author A–Z</option>
        </select>
      </div>
    </div>
  );
}