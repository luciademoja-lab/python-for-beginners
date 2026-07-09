import React from 'react';
import Header from '../../organisms/Header/Header';

const MainLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="main-layout">
      <Header />
      <div className="content-wrapper">
        {children}
      </div>
    </div>
  );
};

export default MainLayout;
