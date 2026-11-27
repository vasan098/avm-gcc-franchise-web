import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import Toast from './Toast';
import CartDrawer from './CartDrawer';
import FiltersDrawer from './FiltersDrawer';
import TestDetailDrawer from './TestDetailDrawer';

export default function Layout({ children }) {
  const { pathname } = useLocation();

  // Scroll to top on route change & trigger .reveal animations
  useEffect(() => {
    window.scrollTo(0, 0);
    const els = Array.from(document.querySelectorAll('.reveal'));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
      <FiltersDrawer />
      <CartDrawer />
      <TestDetailDrawer />
      <Toast />
    </>
  );
}
