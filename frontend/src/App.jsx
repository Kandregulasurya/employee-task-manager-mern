import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PrivateRoute, PublicRoute } from "./components/PrivateRoute";
import "./app.css";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const HRDashboard = lazy(() => import("./pages/HRDashboard"));
const EmployeeDashboard = lazy(() => import("./pages/EmployeeDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const PageLoader = () => (
  <div className="app-loader" role="status" aria-live="polite">
    <span className="spinner spinner-dark" aria-hidden="true" />
    <span>Loading workspace...</span>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={2600}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
          limit={3}
        />

        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            <Route
              path="/hr"
              element={
                <PrivateRoute role="HR">
                  <HRDashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/employee"
              element={
                <PrivateRoute role="Employee">
                  <EmployeeDashboard />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
