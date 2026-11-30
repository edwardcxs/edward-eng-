import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  LayoutGrid,
  Search,
  X,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  type BlogCategory,
  type BlogPost,
} from '../data/blogData';
import type { PortfolioTheme } from '../hooks/useTheme';
import ThemeSwitcher from './ThemeSwitcher';
import BlogSchematic from './BlogSchematic';

interface FullPageBlogProps {
  initialSlug: string;
  onSelectSlug: (slug: string) => void;
  onBack: () => void;
  theme: PortfolioTheme;
  onSelectTheme: (next: PortfolioTheme) => void;
}

export default function FullPageBlog({
  initialSlug,
  onSelectSlug,
  onBack,
  theme,
  onSelectTheme,
}: FullPageBlogProps) {
  const [viewMode, setViewMode] = useState<'archive' | 'article'>(
    initialSlug === 'archive' ? 'archive' : 'article'
  );
  const [activeSlug, setActiveSlug] = useState<string>(
    initialSlug === 'archive' ? BLOG_POSTS[0].slug : initialSlug
  );
  const [categoryFilter, setCategoryFilter] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [mobileEssaysOpen, setMobileEssaysOpen] = useState<boolean>(false);

  useEffect(() => {
    if (initialSlug === 'archive') {
      setViewMode('archive');
    } else {
      const exists = BLOG_POSTS.some((p) => p.slug === initialSlug);
      setActiveSlug(exists ? initialSlug : BLOG_POSTS[0].slug);
      setViewMode('article');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [initialSlug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewMode === 'article') {
          setViewMode('archive');
          onSelectSlug('archive');
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, onBack, onSelectSlug]);

  const activePost: BlogPost =
    BLOG_POSTS.find((p) => p.slug === activeSlug) ?? BLOG_POSTS[0];
  const currentIndex = BLOG_POSTS.findIndex((p) => p.slug === activePost.slug);
  const prevPost = currentIndex > 0 ? BLOG_POSTS[currentIndex - 1] : null;
  const nextPost =
    currentIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[currentIndex + 1] : null;

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory =
      categoryFilter === 'All' || post.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.summary.toLowerCase().includes(q) ||
      post.subjectContext.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const openArticle = (slug: string) => {
    setActiveSlug(slug);
    setViewMode('article');
    setMobileEssaysOpen(false);
    onSelectSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openArchive = () => {
    setViewMode('archive');
    onSelectSlug('archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copySnippet = async (id: string, snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedCodeId(id);
      setTimeout(() => setCopiedCodeId(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const scrollToHeading = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="relative z-10 min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] bg-[#FAFAFA] dark:bg-[#050811] text-[#0A0A0A] dark:text-[#F1F5F9] flex flex-col">
      <div className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6">
        {/* Top Editorial Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7] dark:border-[#1E293B]">
          <div className="min-w-0">
            <h1 className="font-display-walsheim text-[22px] sm:text-[26px] font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F1F5F9] leading-tight">
              Technical Blog &amp; Engineering Notes
            </h1>
            <p className="mt-1 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
              {BLOG_POSTS.length} deep-dive essays across Compilers, Systems, Algorithms, Networks &amp; Discrete Math
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-auto">
            <ThemeSwitcher theme={theme} onSelectTheme={onSelectTheme} />

            <button
              type="button"
              onClick={openArchive}
              className={`min-h-[40px] sm:min-h-0 sm:h-[34px] px-3.5 rounded-[8px] border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'archive'
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] border-[#0A0A0A] dark:border-[#38BDF8]'
                  : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] border-[#D4D4D8] dark:border-[#1E293B] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All Essays</span>
            </button>
            <button
              type="button"
              onClick={() => openArticle(activePost.slug)}
              className={`min-h-[40px] sm:min-h-0 sm:h-[34px] px-3.5 rounded-[8px] border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'article'
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] border-[#0A0A0A] dark:border-[#38BDF8]'
                  : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] border-[#D4D4D8] dark:border-[#1E293B] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Reading View</span>
            </button>
          </div>
        </div>

        {/* ARCHIVE VIEW */}
        {viewMode === 'archive' && (
          <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:overflow-visible sm:flex-wrap no-scrollbar"
                role="tablist"
                aria-label="Filter full-page blog essays"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={categoryFilter === 'All'}
                  onClick={() => setCategoryFilter('All')}
                  className={`min-h-[40px] sm:min-h-0 sm:h-[32px] px-3 rounded-[8px] text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === 'All'
                      ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811]'
                      : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] border border-[#E4E4E7] dark:border-[#1E293B] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  All ({BLOG_POSTS.length})
                </button>
                {BLOG_CATEGORIES.map((category) => {
                  const isActive = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setCategoryFilter(category)}
                      className={`min-h-[40px] sm:min-h-0 sm:h-[32px] px-3 rounded-[8px] text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811]'
                          : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] border border-[#E4E4E7] dark:border-[#1E293B] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-[280px] shrink-0">
                <Search className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search essays (e.g. SSA, TCP)..."
                  aria-label="Search technical blog essays"
                  className="w-full h-[44px] sm:h-[34px] pl-9 pr-10 bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#1E293B] text-[16px] sm:text-[12.5px] font-mono-console text-[#0A0A0A] dark:text-[#F1F5F9] placeholder-[#9CA3AF] dark:placeholder-[#64748B] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear blog search"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-7 sm:h-7 flex items-center justify-center text-[#6B7280] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-10 text-center text-[13px] font-mono-console text-[#52525B] dark:text-[#94A3B8]">
                No technical essays matched &quot;{searchQuery}&quot;.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
                {filteredPosts.map((post) => (
                  <article
                    key={post.slug}
                    className="border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] group flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => openArticle(post.slug)}
                      className="w-full h-full text-left flex flex-col justify-between p-5 sm:p-6 hover:bg-[#FAFAFA] dark:hover:bg-[#0C1324] transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="mb-4 overflow-hidden">
                          <BlogSchematic type={post.schematic} compact />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8] tabular-nums">
                          <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h2 className="mt-2.5 font-display-walsheim text-[19px] sm:text-[21px] font-medium leading-[1.2] tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F1F5F9] group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] transition-colors">
                          {post.title}
                        </h2>
                        <p className="mt-2.5 text-[13.5px] leading-[1.55] text-[#52525B] dark:text-[#94A3B8]">
                          {post.summary}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-[#E4E4E7] dark:border-[#1E293B] flex items-center justify-between gap-2 text-[12px] font-mono-console">
                        <span className="text-[#6B7280] dark:text-[#94A3B8] truncate">{post.subjectContext}</span>
                        <span className="inline-flex items-center gap-1 text-[#0A0A0A] dark:text-[#F1F5F9] group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] font-medium shrink-0">
                          <span>Read Full Essay</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FULL-PAGE ARTICLE READER VIEW */}
        {viewMode === 'article' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Compact Mobile Essay Switcher (visible below lg) */}
            <div className="lg:hidden order-1 border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
              <button
                type="button"
                onClick={() => setMobileEssaysOpen((o) => !o)}
                aria-expanded={mobileEssaysOpen}
                className="w-full px-4 min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="font-mono-console text-[11px] text-[#0066CC] dark:text-[#38BDF8]">
                    Essay {activePost.index}/{BLOG_POSTS.length}
                  </span>
                  <span className="ml-2 text-[12.5px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] truncate">
                    Switch Article
                  </span>
                </div>
                {mobileEssaysOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#52525B] dark:text-[#94A3B8] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#52525B] dark:text-[#94A3B8] shrink-0" />
                )}
              </button>

              {mobileEssaysOpen && (
                <nav
                  className="border-t border-[#E4E4E7] dark:border-[#1E293B] divide-y divide-[#E4E4E7] dark:divide-[#1E293B] max-h-[280px] overflow-y-auto"
                  aria-label="Mobile essay index"
                >
                  {BLOG_POSTS.map((post) => {
                    const isCurrent = post.slug === activePost.slug;
                    return (
                      <button
                        key={post.slug}
                        type="button"
                        onClick={() => openArticle(post.slug)}
                        className={`w-full text-left px-4 py-3 cursor-pointer block ${
                          isCurrent
                            ? 'bg-[#EBF5FF]/70 dark:bg-[#0F2342] text-[#0A0A0A] dark:text-[#F1F5F9]'
                            : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                        }`}
                      >
                        <div className="text-[10.5px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">
                          {post.index}. {post.category} · {post.readTime}
                        </div>
                        <div className="mt-0.5 text-[12.5px] font-medium leading-snug text-[#0A0A0A] dark:text-[#F1F5F9]">
                          {post.title}
                        </div>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Desktop Left Sidebar: Essay Switcher + Section Outline */}
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-24">
              {/* Article Index */}
              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
                <div className="px-4 py-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] flex items-center justify-between">
                  <span className="text-[12px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">All Essays</span>
                  <span className="text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                    {BLOG_POSTS.length} articles
                  </span>
                </div>
                <nav className="divide-y divide-[#E4E4E7] dark:divide-[#1E293B]" aria-label="Blog article index">
                  {BLOG_POSTS.map((post) => {
                    const isCurrent = post.slug === activePost.slug;
                    return (
                      <button
                        key={post.slug}
                        type="button"
                        onClick={() => openArticle(post.slug)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer block ${
                          isCurrent
                            ? 'bg-[#EBF5FF]/70 dark:bg-[#0F2342] text-[#0A0A0A] dark:text-[#F1F5F9]'
                            : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:bg-[#FAFAFA] dark:hover:bg-[#0C1324] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono-console tabular-nums">
                          <span className={isCurrent ? 'text-[#0066CC] dark:text-[#38BDF8] font-medium' : 'text-[#6B7280] dark:text-[#94A3B8]'}>
                            {post.index}. {post.category}
                          </span>
                          <span className="text-[#6B7280] dark:text-[#94A3B8]">{post.readTime}</span>
                        </div>
                        <div
                          className={`mt-1 text-[12.5px] leading-[1.35] ${
                            isCurrent ? 'font-medium text-[#0A0A0A] dark:text-[#F1F5F9]' : 'font-normal'
                          }`}
                        >
                          {post.title}
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* In This Essay TOC */}
              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-4 space-y-2.5">
                <div className="text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">
                  In This Essay
                </div>
                <ul className="space-y-1.5">
                  {activePost.sections.map((sec, idx) => (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => scrollToHeading(sec.id)}
                        className="text-left text-[12.5px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0066CC] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
                      >
                        {idx + 1}. {sec.heading}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Main Manuscript Canvas */}
            <article className="order-2 lg:order-none lg:col-span-8 xl:col-span-9 border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-4 sm:p-8 md:p-12 min-w-0">
              <div className="max-w-[74ch] mx-auto">
                {/* Unboxed Metadata */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] sm:text-[12px] font-mono-console text-[#52525B] dark:text-[#94A3B8] tabular-nums">
                  <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{activePost.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.subjectContext}</span>
                </div>

                {/* Title & Lead */}
                <h2 className="mt-3.5 sm:mt-4 font-display-walsheim text-[24px] sm:text-[36px] md:text-[42px] font-medium leading-[1.12] sm:leading-[1.1] tracking-[-0.035em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
                  {activePost.title}
                </h2>
                <p className="mt-3 sm:mt-4 text-[15px] sm:text-[17.5px] leading-[1.6] text-[#3F3F46] dark:text-[#CBD5E1]">
                  {activePost.subtitle}
                </p>

                {/* Author Line */}
                <div className="mt-5 sm:mt-6 pb-5 sm:pb-7 border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#52525B] dark:text-[#94A3B8]">
                  <div>
                    Written by <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">Edward Kindo</span> · CSE Engineering Notes
                  </div>
                  <button
                    type="button"
                    onClick={openArchive}
                    className="min-h-[36px] sm:min-h-0 inline-flex items-center text-[#0066CC] dark:text-[#38BDF8] hover:underline font-mono-console text-[11.5px] cursor-pointer"
                  >
                    Browse All Essays
                  </button>
                </div>

                {/* Architectural Diagram */}
                <div className="my-6 sm:my-8">
                  <BlogSchematic type={activePost.schematic} />
                </div>

                {/* Key Takeaways Summary */}
                <div className="mb-8 sm:mb-10 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 sm:p-6">
                  <div className="text-[12px] font-mono-console text-[#0066CC] dark:text-[#38BDF8] font-medium mb-2.5 sm:mb-3">
                    Key Engineering Takeaways
                  </div>
                  <ul className="space-y-2 text-[13.5px] sm:text-[14px] leading-[1.55] text-[#27272A] dark:text-[#E2E8F0]">
                    {activePost.keyTakeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="text-[#047857] dark:text-[#34D399] font-mono-console shrink-0" aria-hidden="true">
                          +
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Article Sections */}
                <div className="space-y-8 sm:space-y-10">
                  {activePost.sections.map((section, idx) => (
                    <section key={section.id} id={section.id} className="scroll-mt-24 space-y-3.5 sm:space-y-4">
                      <h3 className="font-display-walsheim text-[19px] sm:text-[24px] font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-[#F1F5F9] leading-[1.2]">
                        {String(idx + 1).padStart(2, '0')}. {section.heading}
                      </h3>

                      <div className="space-y-3.5 sm:space-y-4 text-[14.5px] sm:text-[15.5px] leading-[1.7] sm:leading-[1.72] text-[#27272A] dark:text-[#CBD5E1]">
                        {section.paragraphs.map((paragraph, pIdx) => (
                          <p key={pIdx}>{paragraph}</p>
                        ))}
                      </div>

                      {section.code && (
                        <div className="mt-4 sm:mt-5 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]">
                          <div className="px-3 sm:px-4 py-2 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] flex items-center justify-between gap-2">
                            <span className="font-mono-console text-[11.5px] sm:text-[12px] text-[#52525B] dark:text-[#94A3B8] truncate">
                              {section.code.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => copySnippet(section.id, section.code!.snippet)}
                              className="inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-0 px-2 text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer shrink-0"
                            >
                              {copiedCodeId === section.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                                  <span className="text-[#047857] dark:text-[#34D399] font-medium">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="p-3 sm:p-4 font-mono-console text-[11px] sm:text-[12px] leading-[1.6] text-[#18181B] dark:text-[#E2E8F0] overflow-x-auto">
                            <code>{section.code.snippet}</code>
                          </pre>
                        </div>
                      )}
                    </section>
                  ))}
                </div>

                {/* Previous / Next Essay Navigation */}
                <div className="mt-12 pt-8 border-t border-[#E4E4E7] dark:border-[#1E293B] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {prevPost ? (
                    <button
                      type="button"
                      onClick={() => openArticle(prevPost.slug)}
                      className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] p-4 text-left transition-colors cursor-pointer"
                    >
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Previous Essay</span>
                      </div>
                      <div className="mt-1.5 text-[14px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] leading-[1.35]">
                        {prevPost.title}
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextPost ? (
                    <button
                      type="button"
                      onClick={() => openArticle(nextPost.slug)}
                      className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] p-4 text-left sm:text-right transition-colors cursor-pointer"
                    >
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">
                        <span>Next Essay</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                      <div className="mt-1.5 text-[14px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] leading-[1.35]">
                        {nextPost.title}
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </main>
  );
}
