import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import KitchenPage from "./pages/KitchenPage";
import OrderStatusPage from "./pages/OrderStatusPage";
import LoginPage from "./pages/LoginPage";

import AdminPage from "./pages/AdminPage";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  <div
    className="
    min-h-screen
    bg-zinc-950
    text-white
    p-6
  "
  ></div>
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/table/:tableId"
          element={<HomePage />}
        />
        <Route
          path="/order/:orderId"
          element={<OrderStatusPage />}
        />
        <Route
          path="/login"
          element={<LoginPage />}
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/kitchen"
          element={
            <ProtectedRoute>
              <KitchenPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;