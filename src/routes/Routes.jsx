import { lazy } from "react";
import { Navigate } from "react-router-dom";
import Loadable from "./Loadable.jsx";

const MainLayout = Loadable(lazy(() => import("../layouts/MainLayout.jsx")));
const AuthLayout = Loadable(lazy(() => import("../layouts/AuthLayout.jsx")));

const Login    = Loadable(lazy(() => import("../views/authentication/Login.jsx")));
const Home     = Loadable(lazy(() => import("../views/home/Home.jsx")));
const Tasks    = Loadable(lazy(() => import("../views/tasks/Tasks.jsx")));
const Calendar = Loadable(lazy(() => import("../views/calendar/Calendar.jsx")));
const Reports  = Loadable(lazy(() => import("../views/reports/Reports.jsx")));
const Settings = Loadable(lazy(() => import("../views/settings/Settings.jsx")));

// URL -> layout -> view. Views render where their layout places <Outlet />.
const routes = [
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true,      element: <Home /> },
      { path: "tasks",    element: <Tasks /> },
      { path: "calendar", element: <Calendar /> },
      { path: "reports",  element: <Reports /> },
      { path: "settings", element: <Settings /> },
    ],
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { index: true,   element: <Navigate to="/auth/login" replace /> },
      { path: "login", element: <Login /> },
    ],
  },
  // Unknown URLs go to the app (which sends signed-out users to login).
  { path: "*", element: <Navigate to="/" replace /> },
];

export default routes;
