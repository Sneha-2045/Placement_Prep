import { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: ReactNode;
  isAuthenticated?: boolean;
  user?: {
    firstName: string;
    lastName: string;
  };
}

export function Layout({ children, isAuthenticated = false, user }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={isAuthenticated} user={user} />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}