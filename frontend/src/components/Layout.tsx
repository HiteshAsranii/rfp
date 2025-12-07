import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <div className="app-layout">
      {/* Navigation Header */}
      <header className="app-nav-header">
        <div className="nav-container">
          <div className="nav-brand">
            <h1 className="brand-title">RFP Management System</h1>
            <p className="brand-tagline">Streamline your procurement process</p>
          </div>
          <nav className="nav-tabs">
            <button
              className={`nav-tab ${isActive('/tracking') || isActive('/rfp/') ? 'active' : ''}`}
              onClick={() => navigate('/tracking')}
            >
              Proposals
            </button>
            <button
              className={`nav-tab ${isActive('/vendors') ? 'active' : ''}`}
              onClick={() => navigate('/vendors')}
            >
              Vendors
            </button>
            <button
              className={`nav-tab ${isActive('/') && location.pathname === '/' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              Create RFP
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
