import React from 'react';
import Header from '../../organisms/Header/Header';
import Footer from '../../Footer';
import { BookCTA } from '../../BookWall';

const MainLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="main-layout">
      <Header />
      <div className="content-wrapper">
        {children}
      </div>
      {/* Carries the privacy and terms links on every page. */}
      <Footer />
      {/* Draws itself only for readers who don't have the book yet. */}
      <BookCTA />
    </div>
  );
};

export default MainLayout;
