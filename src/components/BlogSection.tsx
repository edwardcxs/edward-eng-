import { useState } from 'react';
import { ArrowRight, Maximize2 } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  type BlogCategory,
} from '../data/blogData';
import BlogSchematic from './BlogSchematic';

interface BlogSectionProps {
  onOpenFullBlog: (slug?: string) => void;
}

export default function BlogSection({ onOpenFullBlog }: BlogSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | BlogCategory>('All');

  const visiblePosts =
    categoryFilter === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === categoryFilter);

  return (
    <section
      id="blog"
      className="min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] flex flex-col justify-center py-14 sm:py-16 md:py-20 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#050811] scroll-mt-16"
    >
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6">
        {/* Header + Open Full Blog CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-9">
          <div className="max-w-[660px]">
            <h2 className="font-display-walsheim text-[28px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Engineering notes &amp; technical blog.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Long-form architecture writeups across compilers, pipelined RISC-V cores,
              graph search, storage engines, and userspace networking. Select any essay
              to read in full-page mode.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenFullBlog('archive')}
            className="bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] rounded-[8px] min-h-[42px] sm:min-h-0 sm:h-[36px] px-4 text-[12.5px] sm:text-[12px] font-medium hover:opacity-85 transition-opacity inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start md:self-auto whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#60A5FA] dark:text-[#050811]" />
            <span>Open Full Blog</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:overflow-visible sm:flex-wrap no-scrollbar mb-6 sm:mb-8"
          role="tablist"
          aria-label="Filter blog posts by CSE category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'All'}
            onClick={() => setCategoryFilter('All')}
            className={`min-h-[38px] sm:min-h-0 sm:h-[32px] px-3.5 sm:px-3 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === 'All'
                ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811]'
                : 'bg-[#F4F4F5] dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] border border-[#E4E4E7] dark:border-[#1E293B]'
            }`}
          >
            All Essays ({BLOG_POSTS.length})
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
                className={`min-h-[38px] sm:min-h-0 sm:h-[32px] px-3.5 sm:px-3 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811]'
                    : 'bg-[#F4F4F5] dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] border border-[#E4E4E7] dark:border-[#1E293B]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Flush Architectural Grid of Technical Essays */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
          {visiblePosts.map((post) => (
            <article
              key={post.slug}
              className="border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] group flex flex-col"
            >
              <button
                type="button"
                onClick={() => onOpenFullBlog(post.slug)}
                className="w-full h-full text-left flex flex-col justify-between p-5 sm:p-6 hover:bg-[#FAFAFA] dark:hover:bg-[#0C1324] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0077E6] dark:focus-visible:outline-[#38BDF8] focus-visible:outline-offset-[-2px]"
              >
                <div>
                  {/* Diagram Preview */}
                  <div className="mb-4 overflow-hidden">
                    <BlogSchematic type={post.schematic} compact />
                  </div>

                  {/* Clean Unboxed Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8] tabular-nums">
                    <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>

                  <h3 className="mt-2.5 font-display-walsheim text-[18px] sm:text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F1F5F9] group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] transition-colors">
                    {post.title}
                  </h3>

                  <p className="mt-2.5 text-[13px] leading-[1.55] text-[#52525B] dark:text-[#94A3B8]">
                    {post.summary}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#E4E4E7] dark:border-[#1E293B] flex items-center justify-between gap-2 text-[12px] font-mono-console">
                  <span className="text-[#6B7280] dark:text-[#94A3B8] truncate">{post.subjectContext}</span>
                  <span className="inline-flex items-center gap-1 text-[#0A0A0A] dark:text-[#F1F5F9] group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] font-medium shrink-0">
                    <span>Read Essay</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
