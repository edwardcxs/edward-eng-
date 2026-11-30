import { useState, useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { useTheme } from './hooks/useTheme';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import HeroCanvas, { type SandboxTab } from './components/HeroCanvas';
import FullPageSandbox from './components/FullPageSandbox';
import FullPageBlog from './components/FullPageBlog';
import VendorStrip from './components/VendorStrip';
import AutomationBand from './components/AutomationBand';
import BentoTelemetryGrid from './components/BentoTelemetryGrid';
import ArchitecturesMasonry from './components/ArchitecturesMasonry';
import CredentialsLedger from './components/CredentialsLedger';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ContactModal from './components/ContactModal';

function getInitialSandboxTab(): SandboxTab | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash;
  if (h.startsWith('#sandbox-lab-')) {
    return h.slice('#sandbox-lab-'.length) as SandboxTab;
  }
  return null;
}

function getInitialBlogSlug(): string | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash;
  if (h === '#blog') return 'archive';
  if (h.startsWith('#blog-page-')) {
    return h.slice('#blog-page-'.length) || 'archive';
  }
  return null;
}

export default function App() {
  const { theme, setTheme } = useTheme();
  const [contactOpen, setContactOpen] = useState(false);
  const [fullPageSandboxTab, setFullPageSandboxTab] = useState<SandboxTab | null>(getInitialSandboxTab);
  const [fullPageBlogSlug, setFullPageBlogSlug] = useState<string | null>(getInitialBlogSlug);

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const nextTab = (e.state?.sandboxTab as SandboxTab | undefined) ?? getInitialSandboxTab();
      const nextBlogSlug = (e.state?.blogSlug as string | undefined) ?? getInitialBlogSlug();
      setFullPageSandboxTab(nextTab);
      setFullPageBlogSlug(nextBlogSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openSandboxPage = (tab: SandboxTab) => {
    setFullPageBlogSlug(null);
    window.history.pushState({ sandboxTab: tab }, '', `#sandbox-lab-${tab}`);
    setFullPageSandboxTab(tab);
  };

  const openBlogPage = (slug = 'archive') => {
    setFullPageSandboxTab(null);
    window.history.pushState({ blogSlug: slug }, '', `#blog-page-${slug}`);
    setFullPageBlogSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateBlogSlug = (slug: string) => {
    window.history.pushState({ blogSlug: slug }, '', `#blog-page-${slug}`);
    setFullPageBlogSlug(slug);
  };

  const closeFullPageViews = (scrollTargetId?: string) => {
    setFullPageSandboxTab(null);
    setFullPageBlogSlug(null);
    if (
      window.location.hash === '#blog' ||
      window.location.hash.startsWith('#sandbox-lab-') ||
      window.location.hash.startsWith('#blog-page-')
    ) {
      window.history.pushState(null, '', scrollTargetId ? `#${scrollTargetId}` : '#home');
    }
    if (scrollTargetId) {
      setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const handleNavbarNavigate = (href: string) => {
    const targetId = href.replace(/^#/, '');
    if (targetId === 'blog') {
      if (fullPageBlogSlug === 'archive') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        openBlogPage('archive');
      }
      return;
    }
    if (targetId === 'sandbox' && fullPageSandboxTab) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (fullPageSandboxTab || fullPageBlogSlug) {
      closeFullPageViews(targetId);
    } else {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pageBody: ReactNode = fullPageSandboxTab ? (
    <FullPageSandbox
      initialTab={fullPageSandboxTab}
      onBack={() => closeFullPageViews('sandbox')}
      theme={theme}
      onSelectTheme={setTheme}
    />
  ) : fullPageBlogSlug ? (
    <FullPageBlog
      initialSlug={fullPageBlogSlug}
      onSelectSlug={updateBlogSlug}
      onBack={() => closeFullPageViews('home')}
      theme={theme}
      onSelectTheme={setTheme}
    />
  ) : (
    <main className="relative z-10">
      <HeroSection
        onReadMore={() => openBlogPage('archive')}
        theme={theme}
        onSelectTheme={setTheme}
      />
      <VendorStrip />
      <HeroCanvas onOpenFullPage={openSandboxPage} />
      <AutomationBand />
      <BentoTelemetryGrid />
      <ArchitecturesMasonry />
      <CredentialsLedger onOpenContact={() => setContactOpen(true)} />
      <ContactSection />
    </main>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white dark:bg-[#050811] text-[#0A0A0A] dark:text-[#F1F5F9] relative">
        {/* Subtle Paper-Grain Texture */}
        <div
          className="pointer-events-none fixed inset-0 z-30 void-grain-layer opacity-50 dark:opacity-20"
          aria-hidden="true"
        />

        <Navbar
          onOpenContact={() => setContactOpen(true)}
          onNavigateSection={handleNavbarNavigate}
          isSandboxPage={Boolean(fullPageSandboxTab)}
          isBlogPage={Boolean(fullPageBlogSlug)}
        />

        {pageBody}

        <Footer
          onOpenContact={() => setContactOpen(true)}
          onNavigateSection={handleNavbarNavigate}
          theme={theme}
          onSelectTheme={setTheme}
        />

        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
