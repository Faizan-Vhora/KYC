import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/common/PrivateRoute';

// Pages
import SignIn from './pages/SignIn';
import CreateAccount from './pages/CreateAccount';
import SellerDashboard from './pages/SellerDashboard';
import Configuration from './pages/Configuration';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/create-account" element={<CreateAccount />} />

      {/* Protected Routes */}
      <Route
        path="/sellers"
        element={
          <PrivateRoute>
            <SellerDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/configuration"
        element={
          <PrivateRoute>
            <Configuration />
          </PrivateRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}

export default App;
