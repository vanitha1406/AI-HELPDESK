import type { Metadata } from 'next';
import './globals.css';
import ThemeToggle from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'CMRTC Helpdesk',
  description: 'Intelligent ticket routing and emergency SOS platform for CMR Technical Campus',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <div 
          className="theme-toggle-fixed" 
          style={{ 
            position: 'fixed', 
            top: '2rem', 
            right: '2rem', 
            zIndex: 9999,
            padding: '4px',
            background: 'var(--surface)',
            backdropFilter: 'blur(10px)',
            borderRadius: '24px',
            border: '1px solid var(--surface-border)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}
        >
          <ThemeToggle />
        </div>
        <div className="page-wrapper">
          <main className="container" style={{ flex: 1 }}>
            {children}
          </main>
          <footer className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center', opacity: 0.6, fontSize: '0.9rem' }}>
            <p>&copy; 2026 CMR Technical Campus. All rights reserved.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
