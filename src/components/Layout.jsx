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
  const { pathname, hash, key } = useLocation();

  // Scroll to hash target (cross-page or same-page) or top on route change
  useEffect(() => {
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      let attempts = 0;
      let timerId = null;

      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (attempts < 10) {
          attempts += 1;
          timerId = setTimeout(tryScroll, 40);
        }
      };

      const rafId = requestAnimationFrame(tryScroll);
      return () => {
        cancelAnimationFrame(rafId);
        if (timerId) clearTimeout(timerId);
      };
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, key]);

  // Trigger .reveal animations on route change
  useEffect(() => {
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
