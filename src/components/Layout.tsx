import Sidebar from './Sidebar';
import TopNav from './TopNav';
import type { View } from '../types';

export default function Layout({ children, view }: { children: React.ReactNode; view?: View }) {
  return (
    <div className="flex h-full bg-canvas text-ink">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-6">
          <div key={view ?? 'default'} className="page-transition">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
