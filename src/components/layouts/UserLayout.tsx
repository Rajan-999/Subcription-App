import { Outlet } from 'react-router-dom';
import { Header } from './Header';

export function UserLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border bg-muted/50 py-6">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 LearnHub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
