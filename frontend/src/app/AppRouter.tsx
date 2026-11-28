import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Header, Footer } from "../components/layout/Shell";

const Feed = lazy(() => import("../features/posts/Feed").then((module) => ({ default: module.Feed })));
const AuthPage = lazy(() => import("../features/auth/AuthPages").then((module) => ({ default: module.AuthPage })));
const Forgot = lazy(() => import("../features/auth/AuthPages").then((module) => ({ default: module.Forgot })));
const Reset = lazy(() => import("../features/auth/AuthPages").then((module) => ({ default: module.Reset })));
const Account = lazy(() => import("../features/account/Account").then((module) => ({ default: module.Account })));
const Profile = lazy(() => import("../features/posts/PostPages").then((module) => ({ default: module.Profile })));
const PostPage = lazy(() => import("../features/posts/PostPages").then((module) => ({ default: module.PostPage })));
const NotFound = lazy(() => import("../features/posts/PostPages").then((module) => ({ default: module.NotFound })));

function RouteFallback() {
  return <div className="loading" role="status" aria-live="polite">Loading page…</div>;
}

export function AppRouter() {
  return (
    <div className="app-shell">
      <Header />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/posts" element={<Feed />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/forgot-password" element={<Forgot />} />
          <Route path="/reset-password" element={<Reset />} />
          <Route path="/account" element={<Account />} />
          <Route path="/users/:id/posts" element={<Profile />} />
          <Route path="/posts/:id" element={<PostPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </div>
  );
}
