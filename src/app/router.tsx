import { createBrowserRouter, Outlet } from "react-router";
import AppLayout from "@/app/layouts/AppLayout";
import { authRoutes } from "@/features/auth/routes";
import RequireAuth from "@/app/guards/RequireAuth";
import RequireOnboarding from "@/app/guards/RequireOnboarding";
import { HomePage } from "@/features/home/pages/HomePage";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import RouteErrorPage from "@/app/pages/RouteErrorPage";

export const router = createBrowserRouter(
  [
    {
      element: <Outlet />,
      ErrorBoundary: RouteErrorPage,
      children: [
        ...authRoutes,
        {
          element: <RequireAuth />,
          children: [
            {
              element: <RequireOnboarding />,
              children: [
                {
                  element: <AppLayout />,
                  children: [{ index: true, element: <HomePage /> }],
                },
              ],
            },
          ],
        },
        {
          path: "*",
          element: <NotFoundPage />,
        },
      ],
    },
  ],
  {
    basename: "/mood-tracking-app-frontend/",
  },
);
