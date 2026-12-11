import { describe, expect, it } from 'vitest';
import { BLOG_CONSOLIDATION_2026_12, BLOG_SLUG_ES, BLOG_SLUG_REDIRECTS, blogConsolidationRedirects, blogSlugRedirects } from './blog-redirects';

describe('blog consolidation redirects', () => {
  const retired = new Set(BLOG_CONSOLIDATION_2026_12.flatMap((r) => [r.fromEn, r.fromEs]));

  it('never redirects to a post that was itself retired', () => {
    for (const { toEn, toEs } of BLOG_CONSOLIDATION_2026_12) {
      expect(retired.has(toEn)).toBe(false);
      expect(retired.has(toEs)).toBe(false);
    }
    for (const target of Object.values(BLOG_SLUG_REDIRECTS)) {
      expect(retired.has(target)).toBe(false);
    }
  });

  it('emits one rule per slug and language, with no duplicate source', () => {
    const rules = blogConsolidationRedirects();
    expect(rules).toHaveLength(BLOG_CONSOLIDATION_2026_12.length * 4);
    expect(new Set(rules.map((r) => r.source)).size).toBe(rules.length);
  });

  it('does not collide with the first consolidation', () => {
    for (const from of Object.keys(BLOG_SLUG_REDIRECTS)) {
      expect(retired.has(from)).toBe(false);
    }
  });

  it('sends the first consolidation straight to the Spanish slug under /es', () => {
    const rules = blogSlugRedirects();
    for (const [from, to] of Object.entries(BLOG_SLUG_REDIRECTS)) {
      expect(BLOG_SLUG_ES[to]).toBeTruthy();
      const es = rules.find((r) => r.source === `/es/blog/${from}`);
      expect(es?.destination).toBe(`/es/blog/${BLOG_SLUG_ES[to]}`);
      expect(rules.some((r) => r.source === `/es/blog/${BLOG_SLUG_ES[from]}`)).toBe(true);
    }
  });

  it('has no duplicate source across both consolidations', () => {
    const sources = [...blogSlugRedirects(), ...blogConsolidationRedirects()].map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
  });
});
