'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  /** Show "New Dataset" CTA instead of primary upload CTA */
  variant?: 'landing' | 'story';
}

const LogoIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

export function Navbar({ variant = 'landing' }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  const navLinks =
    variant === 'landing'
      ? [
          { label: 'Features', href: '#features' },
          { label: 'Demo', href: '#demo' },
        ]
      : [];

  return (
    <>
      <header
        className="no-print"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: 56,
          display: 'flex',
          alignItems: 'center',
          background: scrolled ? 'var(--glass-bg)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px) saturate(160%)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(16px) saturate(160%)' : 'none',
          borderBottom: scrolled ? '1px solid var(--glass-border)' : '1px solid transparent',
          transition: 'background 0.3s ease, border-color 0.3s ease, backdrop-filter 0.3s ease',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--container-lg)',
            margin: '0 auto',
            padding: '0 var(--space-6)',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              textDecoration: 'none',
              color: 'var(--text-primary)',
              flexShrink: 0,
            }}
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              style={{
                width: 32,
                height: 32,
                background: 'var(--accent)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: 'var(--shadow-glow)',
              }}
            >
              <LogoIcon />
            </motion.div>
            <span style={{ fontWeight: 600, fontSize: 'var(--text-base)', letterSpacing: '-0.01em' }}>
              Data Story
            </span>
          </Link>

          {/* Desktop nav links — centre */}
          {navLinks.length > 0 && (
            <nav
              className="hidden md:flex"
              style={{ gap: 'var(--space-6)', listStyle: 'none', margin: 0, padding: 0 }}
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  style={{
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 500,
                    transition: 'color var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          {/* Right side controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexShrink: 0 }}>
            <ThemeToggle />

            {variant === 'story' ? (
              <Link href="/" className="btn-ghost hidden md:inline-flex" style={{ padding: '6px 14px', fontSize: 'var(--text-sm)' }}>
                New Dataset
              </Link>
            ) : (
              <a href="#upload" className="btn-primary hidden md:inline-flex" style={{ padding: '8px 16px', fontSize: 'var(--text-sm)' }}>
                Try it free
              </a>
            )}

            {/* Hamburger — mobile only */}
            <button
              className="btn-icon md:hidden"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label="Open menu"
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                {drawerOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile glass drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 40,
                background: 'rgba(0,0,0,0.5)',
              }}
            />
            {/* Drawer */}
            <motion.div
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 260 }}
              className="glass"
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                zIndex: 49,
                width: 280,
                borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)',
                padding: 'var(--space-8) var(--space-6)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-6)',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>
                Menu
              </div>
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    fontSize: 'var(--text-base)',
                    fontWeight: 500,
                  }}
                >
                  {link.label}
                </a>
              ))}
              {variant === 'story' ? (
                <Link href="/" className="btn-ghost" onClick={() => setDrawerOpen(false)}>
                  New Dataset
                </Link>
              ) : (
                <a href="#upload" className="btn-primary" onClick={() => setDrawerOpen(false)}>
                  Try it free
                </a>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
