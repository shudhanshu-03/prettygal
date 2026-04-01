import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ToastContainer from './ToastContainer';

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />
      <CartDrawer />
      <main
        key={location.pathname}
        className="flex-grow pg-page-enter"
      >
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

