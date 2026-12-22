import React, { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AiChatbot } from './components/chatbot/AiChatbot';
import { Modal, ToastContainer } from './components/ui/Primitives';
import { BookingForm } from './components/booking/BookingForm';
import { useAuth } from './context/AuthContext';

import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { LoginPage } from './pages/LoginPage';
import { CustomerDashboard } from './pages/dashboards/CustomerDashboard';
import { ClientDashboard } from './pages/dashboards/ClientDashboard';
import { OemDashboard } from './pages/dashboards/OemDashboard';
import { ProviderDashboard } from './pages/dashboards/ProviderDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AiChatbot />
    </div>
  );
}

function AppInner() {
  const { quickBook, closeQuickBook } = useAuth();

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
        <Route path="/book" element={<PublicLayout><BookingPage /></PublicLayout>} />
        <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />

        <Route path="/dashboard/customer" element={<CustomerDashboard />} />
        <Route path="/dashboard/client" element={<ClientDashboard />} />
        <Route path="/dashboard/oem" element={<OemDashboard />} />
        <Route path="/dashboard/provider" element={<ProviderDashboard />} />
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
        <Route path="*" element={<PublicLayout><HomePage /></PublicLayout>} />
      </Routes>

      {/* Global Dynamic Quick-Book Modal */}
      <Modal
        open={quickBook.open}
        onClose={closeQuickBook}
        title="Book an OniT Service"
        subtitle="Minimum steps · OTP verified · Instant Ticket ID"
        maxWidth="max-w-2xl"
      >
        <BookingForm
          initialServiceSlug={quickBook.serviceSlug}
          initialPinCode={quickBook.pinCode}
          initialProblem={quickBook.prefillProblem}
          compact
        />
      </Modal>

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppInner />
    </HashRouter>
  );
}
