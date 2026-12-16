import { BookOpen, Plus } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="app-header">
        <div className="header-container">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <BookOpen size={22} aria-hidden="true" />
            </span>

            <span>Blog Post Manager</span>
          </Link>

          <Link
            to="/posts/new"
            className="button button-primary"
          >
            <Plus size={18} aria-hidden="true" />
            New post
          </Link>
        </div>
      </header>

      <main id="main-content" className="main-container">
        <Outlet />
      </main>

      <footer className="app-footer">
        <span>Blog Post Manager</span>
        <span>Built with React and ASP.NET Core</span>
      </footer>
    </div>
  );
}