import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PcclmPage from './pages/PcclmPage';
import SarcPage from './pages/SarcPage';
import AvmPage from './pages/AvmPage';
import FranchisePage from './pages/FranchisePage';
import MfcPage from './pages/MfcPage';
import PrintProfilePage from './pages/PrintProfilePage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/print-profile" element={<PrintProfilePage />} />
          <Route path="/print-profile.html" element={<Navigate to="/print-profile" replace />} />
          <Route
            path="/*"
            element={
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/index.html" element={<Navigate to="/" replace />} />
                  <Route path="/pcclm" element={<PcclmPage />} />
                  <Route path="/pcclm.html" element={<Navigate to="/pcclm" replace />} />
                  <Route path="/sarc" element={<SarcPage />} />
                  <Route path="/sarc.html" element={<Navigate to="/sarc" replace />} />
                  <Route path="/avm" element={<AvmPage />} />
                  <Route path="/avm.html" element={<Navigate to="/avm" replace />} />
                  <Route path="/franchise" element={<FranchisePage />} />
                  <Route path="/franchise.html" element={<Navigate to="/franchise" replace />} />
                  <Route path="/mfc" element={<MfcPage />} />
                  <Route path="/mfc.html" element={<Navigate to="/mfc" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
