import { useState, useEffect, useRef } from 'react';
import '../styles/Navbar.css';

const Navbar = ({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  handleExport?: () => void;
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        isMenuOpen &&
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <header className="dashboard-header" ref={headerRef}>
      <div className="logo-area">
        <div className="logo-icon">
          <img
            src="src\assets\Pemko_rmBg.png"
            alt="Logo"
            className="logo-img"
          />
        </div>
        <div className="logo-text">
          <span className="logo-title">LAYANAN</span>
          <span className="logo-subtitle">Kota Banda Aceh</span>
        </div>
      </div>

      <button
        type="button"
        className="hamburger-btn"
        onClick={() => setIsMenuOpen((prev) => !prev)}
        aria-label="Toggle Menu"
        aria-expanded={isMenuOpen}
      >
        {isMenuOpen ? (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        )}
      </button>

      <nav className={`nav-tabs ${isMenuOpen ? 'open' : ''}`}>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'grafik' ? 'active' : ''}`}
          onClick={() => handleSelectTab('grafik')}
        >
          Grafik Layanan
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'saran' ? 'active' : ''}`}
          onClick={() => handleSelectTab('saran')}
        >
          Rekapitulasi Layanan
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'analisis' ? 'active' : ''}`}
          onClick={() => handleSelectTab('analisis')}
        >
          Analisis Optimalisasi
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'tabel' ? 'active' : ''}`}
          onClick={() => handleSelectTab('tabel')}
        >
          Tabel Layanan
        </button>
      </nav>
    </header>
  );
};

export default Navbar;