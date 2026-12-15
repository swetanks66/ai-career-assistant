import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "../src/features/auth/pages/Register";
import Protected from "./features/auth/components/protected";
import Interview from "./features/interview/pages/Interview";
import Home from "./features/interview/pages/Home";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password/:token", element: <ResetPassword /> },

  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: (
      <Protected>
        <Home />
      </Protected>
    ),
  },
  {
    path: "/interview/:interviewId",
    element: (
      <Protected>
        <Interview />
      </Protected>
    ),
  },
]);
