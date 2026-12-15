import { BookOpen, Plus } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <>
      <header className="app-header">
        <div className="header-container">
          <Link to="/" className="brand">
            <BookOpen size={24} aria-hidden="true" />
            <span>Blog Post Manager</span>
          </Link>

          <Link to="/posts/new" className="button button-primary">
            <Plus size={18} aria-hidden="true" />
            New post
          </Link>
        </div>
      </header>

      <main className="main-container">
        <Outlet />
      </main>
    </>
  );
}