/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import AuthLayout from "../layouts/AuthLayout.jsx";

const Welcome = lazy(() => import("../views/auth/Welcome.jsx"));
const Login = lazy(() => import("../views/auth/Login.jsx"));
const Register = lazy(() => import("../views/auth/Register.jsx"));
const Units = lazy(() => import("../views/units/Units.jsx"));
const Posts = lazy(() => import("../views/posts/Posts.jsx"));
const Chats = lazy(() => import("../views/chats/Chats.jsx"));
const ChatRoom = lazy(() => import("../views/chats/ChatRoom.jsx"));
const Profile = lazy(() => import("../views/profile/Profile.jsx"));
const Preferences = lazy(() => import("../views/preferences/Preferences.jsx"));
const PostForm = lazy(() => import("../views/posts/PostForm.jsx"));
const PostDetail = lazy(() => import("../views/posts/PostDetail.jsx"));
const PostHistory = lazy(() => import("../views/posts/PostHistory.jsx"));
const Comments = lazy(() => import("../views/comments/Comments.jsx"));
const ForgotPassword = lazy(() => import("../views/auth/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("../views/auth/ResetPassword.jsx"));
const Privacy = lazy(() => import("../views/legal/Privacy.jsx"));
const UnitSettings = lazy(() => import("../views/unit/UnitSettings.jsx"));

const w = (el) => <Suspense fallback={<p className="p-8 text-center text-sm text-muted">Cargando…</p>}>{el}</Suspense>;

const routes = [
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { index: true, element: w(<Welcome />) },
      { path: "login", element: w(<Login />) },
      { path: "register", element: w(<Register />) },
      { path: "forgot", element: w(<ForgotPassword />) },
      { path: "reset", element: w(<ResetPassword />) },
    ],
  },
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/units" replace /> },
      { path: "units", element: w(<Units />) },
      { path: "posts", element: w(<Posts />) },
      { path: "comments", element: w(<Comments />) },
      { path: "chats", element: w(<Chats />) },
      { path: "chats/:id", element: w(<ChatRoom />) },
      { path: "profile", element: w(<Profile />) },
      { path: "preferences", element: w(<Preferences />) },
      { path: "posts/new", element: w(<PostForm />) },
      { path: "posts/history", element: w(<PostHistory />) },
      { path: "posts/:id", element: w(<PostDetail />) },
      { path: "posts/:id/edit", element: w(<PostForm />) },
      { path: "unit-settings", element: w(<UnitSettings />) },
    ],
  },
  { path: "/privacidad", element: w(<Privacy />) },
  { path: "*", element: <Navigate to="/" replace /> },
];

export default routes;