'use client';

import { useLayout } from '@/context/layout-context';
import { Navbar } from '@/components/cosmic-explorer/navbar';
import { ReactNode } from 'react';

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { isNavbarVisible } = useLayout();

  return (
    <div>
      {isNavbarVisible && <Navbar />}
      <div className={isNavbarVisible ? 'pt-16' : ''}>
        {children}
      </div>
    </div>
  );
};