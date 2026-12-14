
import { Navigate, Route, Routes } from "react-router-dom";

import Landing from "../pages/Landing";
import Login from "../pages/Login";
import Signup from "../pages/Signup";

import WorkspacePage from "../layouts/WorkspacePage";

import Dashboard from "../pages/Dashboard";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Workspace */}
      <Route
        path="/dashboard"
        element={
          <WorkspacePage>
            <Dashboard />
          </WorkspacePage>
        }
      />

      {/* Unknown routes return to the public homepage */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
