import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/ProtectedRoute.jsx';

// Pages
import HomePage from './pages/HomePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import OrderDetailPage from './pages/OrderDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProductsPage from './pages/admin/AdminProductsPage.jsx';
import AdminOrdersPage from './pages/admin/AdminOrdersPage.jsx';
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';

// Layout wrapper for pages with Navbar + Footer
const MainLayout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
);

// Layout without footer (auth pages, fullscreen)
const AuthLayout = ({ children }) => <>{children}</>;

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public routes with Navbar/Footer */}
        <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
        <Route path="/products" element={<MainLayout><ProductsPage /></MainLayout>} />
        <Route path="/products/:id" element={<MainLayout><ProductDetailPage /></MainLayout>} />

        {/* Guest-only routes (redirect if logged in) */}
        <Route path="/login" element={<AuthLayout><GuestRoute><LoginPage /></GuestRoute></AuthLayout>} />
        <Route path="/register" element={<AuthLayout><GuestRoute><RegisterPage /></GuestRoute></AuthLayout>} />

        {/* Protected user routes */}
        <Route path="/cart" element={<MainLayout><ProtectedRoute><CartPage /></ProtectedRoute></MainLayout>} />
        <Route path="/checkout" element={<MainLayout><ProtectedRoute><CheckoutPage /></ProtectedRoute></MainLayout>} />
        <Route path="/profile" element={<MainLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></MainLayout>} />
        <Route path="/orders" element={<MainLayout><ProtectedRoute><OrdersPage /></ProtectedRoute></MainLayout>} />
        <Route path="/orders/:id" element={<MainLayout><ProtectedRoute><OrderDetailPage /></ProtectedRoute></MainLayout>} />

        {/* Admin routes */}
        <Route path="/admin" element={<MainLayout><AdminRoute><AdminDashboard /></AdminRoute></MainLayout>} />
        <Route path="/admin/products" element={<MainLayout><AdminRoute><AdminProductsPage /></AdminRoute></MainLayout>} />
        <Route path="/admin/orders" element={<MainLayout><AdminRoute><AdminOrdersPage /></AdminRoute></MainLayout>} />
        <Route path="/admin/users" element={<MainLayout><AdminRoute><AdminUsersPage /></AdminRoute></MainLayout>} />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default App;
