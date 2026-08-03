import React from 'react';
import Header from '../../organisms/Header/Header';
import Footer from '../../Footer';

const MainLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="main-layout">
      <Header />
      <div className="content-wrapper">
        {children}
      </div>
      {/* Carries the privacy and terms links on every page. */}
      <Footer />
    </div>
  );
};

export default MainLayout;
