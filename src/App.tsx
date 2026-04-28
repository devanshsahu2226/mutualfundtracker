import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import MutualFunds from './pages/MutualFunds';
import NPS from './pages/NPS';
import FD from './pages/FD';
import Contact from './pages/Contact';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');

  if (!isAuthenticated) {
    return <Auth />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home />;
      case 'mf': return <MutualFunds />;
      case 'nps': return <NPS />;
      case 'fd': return <FD />;
      case 'contact': return <Contact />;
      default: return <Home />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PortfolioProvider>
        <AppContent />
      </PortfolioProvider>
    </AuthProvider>
  );
}

