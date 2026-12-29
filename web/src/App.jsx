import { useState } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Viewer from "./components/Viewer";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import { useAuth } from "./contexts/AuthContext";
import { useWebsiteData } from "./useWebsiteData";
import { API_BASE } from "./api";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  return children;
}

function HeatmapViewer() {
  const { websiteId } = useParams();
  const { token } = useAuth();
  const [path, setPath] = useState("/");
  const { data: site, loading } = useWebsiteData(token, websiteId);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="size-8 animate-spin rounded-full border-4 border-slate-200 border-t-red-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar path={path} onPathChange={setPath} />
      <Viewer siteUrl={site?.url ?? ""} path={path} apiBase={API_BASE} />
    </div>
  );
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate replace to="/" /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={user ? <Navigate replace to="/" /> : <RegisterPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/site/:websiteId"
        element={
          <ProtectedRoute>
            <HeatmapViewer />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}

export default App;
