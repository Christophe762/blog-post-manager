import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import BlogPostListPage from "./pages/BlogPostListPage";
import BlogPostDetailsPage from "./pages/BlogPostDetailsPage";
import CreateBlogPostPage from "./pages/CreateBlogPostPage";
import EditBlogPostPage from "./pages/EditBlogPostPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<BlogPostListPage />} />

          <Route
            path="posts/new"
            element={<CreateBlogPostPage />}
          />

          <Route
            path="posts/:id"
            element={<BlogPostDetailsPage />}
          />

          <Route
            path="posts/:id/edit"
            element={<EditBlogPostPage />}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}