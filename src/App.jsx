import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Home from './pages/Home';
import CategoryView from './pages/CategoryView';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import AccountPage from './pages/AccountPage';
import ContactPage from './pages/ContactPage';
import AppointmentPage from './pages/AppointmentPage';
import StoreLocatorPage from './pages/StoreLocatorPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/ProtectedRoute';
import ShippingPage from './pages/informational/ShippingPage';
import ReturnsPage from './pages/informational/ReturnsPage';
import FAQPage from './pages/informational/FAQPage';
import TrackingPage from './pages/informational/TrackingPage';
import AboutPage from './pages/informational/AboutPage';
import SustainabilityPage from './pages/informational/SustainabilityPage';
import EthicsPage from './pages/informational/EthicsPage';
import BoutiqueServicesPage from './pages/informational/BoutiqueServicesPage';
import PrivateShoppingPage from './pages/informational/PrivateShoppingPage';
import PrivacyPage from './pages/informational/PrivacyPage';
import TermsPage from './pages/informational/TermsPage';
import CookiesPage from './pages/informational/CookiesPage';

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="category/:categorySlug" element={<CategoryView />} />
          <Route path="category/:parentSlug/:categorySlug" element={<CategoryView />} />
          <Route path="category/:parentSlug/:subSlug/:categorySlug" element={<CategoryView />} />
          <Route path="products/:productId" element={<ProductDetail />} />

          {/* Cart — public */}
          <Route path="cart" element={<CartPage />} />

          {/* Checkout — requires login */}
          <Route
            path="checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />

          {/* Order Confirmation */}
          <Route path="order-confirmation" element={<OrderConfirmationPage />} />

          {/* Account Dashboard */}
          <Route
            path="account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />

          {/* Informational & Interactive */}
          <Route path="contact" element={<ContactPage />} />
          <Route path="appointment" element={<AppointmentPage />} />
          <Route path="store-locator" element={<StoreLocatorPage />} />
          
          <Route path="shipping" element={<ShippingPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="faq" element={<FAQPage />} />
          <Route path="tracking" element={<TrackingPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="sustainability" element={<SustainabilityPage />} />
          <Route path="ethics" element={<EthicsPage />} />
          <Route path="boutique-services" element={<BoutiqueServicesPage />} />
          <Route path="private-shopping" element={<PrivateShoppingPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="cookies" element={<CookiesPage />} />

          {/* 404 catch-all */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default App;
