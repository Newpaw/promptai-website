# Project Brief: PromptAI s.r.o. Website

## 1. Project Goal

Create a premium, visually striking, and trustworthy company website for **PromptAI s.r.o.** The website must be **mobile-first**, very fast, accessible, technically clean, and designed for both classic SEO and discoverability in AI-driven search and answer systems.

The site must not only look beautiful, but also make it immediately clear to both humans and machines:

* what the company does,
* who it serves,
* why it is credible,
* and what action the visitor should take next.

---

## 2. Recommended Tech Stack

Use:

* **Next.js (App Router)**
* **TypeScript**
* **Tailwind CSS**
* **MDX or Markdown-based content pipeline for articles**
* **Dockerized Node.js deployment**

Prefer:

* **Static rendering / ISR** for marketing and article pages
* **SSR only where truly needed**

The site must support:

* built-in metadata management,
* sitemap generation,
* robots.txt generation,
* Open Graph support,
* structured data,
* article publishing through a secured REST API.

---

## 3. Design Direction

The visual direction should feel like a **high-end AI studio / consultancy**, not a generic SaaS template.

### Design principles

* dark or deep neutral base with strong contrast,
* premium typography,
* clean hierarchy,
* spacious layout,
* elegant micro-interactions,
* bento-grid inspired sections,
* subtle futuristic / cyber accents,
* one visually strong hero moment,
* restrained use of motion and visual effects.

### Important note

Do **not** overload the website with trends. The design should feel modern and memorable, but performance and clarity come first.

Use inspiration from **[https://zumeirah.com/best-web-design-trends-2026/](https://zumeirah.com/best-web-design-trends-2026/)**, especially:

* bold typography,
* dark mode aesthetics,
* bento grid structure,
* subtle immersive elements,
* premium motion details.

Do **not** turn the site into a visual circus.

---

## 4. Mobile-First UX Rules

Design the entire site from mobile upward.

### Requirements

* hero section must be immediately understandable on mobile,
* primary CTA must be visible early,
* navigation must be simple and fast,
* text must remain highly readable,
* no critical content may be hidden behind interactions,
* mobile version must contain the same important content and metadata as desktop.

The mobile experience is the priority, not a reduced afterthought.

---

## 5. Information Architecture

The site should include at least these pages/sections:

* **Home**
* **Services / What We Do**
* **Solutions / Use Cases**
* **About PromptAI**
* **Articles / Insights**
* **Contact / Book a Call**
* **Privacy Policy**
* **Terms / Legal**
* **Cookie information if needed**

### Recommended additions

* **Author profile pages**
* **FAQ section**
* **Case studies / references** once available

---

## 6. Homepage Structure

The homepage must include these content blocks:

### 6.1 Hero

* strong value proposition in one sentence,
* short supporting text,
* one primary CTA,
* one secondary CTA.

### 6.2 What PromptAI Does

A short and clear explanation of what the company offers and what value it creates.

### 6.3 Capability / Services Grid

Use a clean card layout or bento-grid.

### 6.4 Why PromptAI

Present trust drivers such as:

* expertise,
* approach,
* execution quality,
* business impact.

### 6.5 Use Cases / Outcomes

Show concrete examples of how the company helps clients.

### 6.6 Featured Articles

Display selected recent articles from the insights section.

### 6.7 FAQ

Real questions and real answers that are also visible on the page.

### 6.8 Final CTA

Simple, direct call to action.

---

## 7. SEO and AI Search Readiness Requirements

The website must be technically and semantically strong.

### Core requirements

* each important page must have a clear intent,
* unique `title`, `meta description`, and `H1` for each page,
* main content must be available in HTML,
* important text must not depend on client-side rendering,
* URLs must be short, descriptive, and clean,
* canonical URLs must be implemented,
* internal linking must use real crawlable links,
* robots.txt must be generated,
* sitemap.xml must be generated,
* RSS or Atom feed must be generated for articles,
* publishing a new article must update sitemap/feed state.

### SEO philosophy

Do not use fake “AI SEO tricks.”
The site should be optimized through:

* clarity,
* crawlability,
* content quality,
* performance,
* structured data,
* strong information architecture.

---

## 8. Structured Data Requirements

Implement valid **JSON-LD structured data**.

### Required schemas

* `Organization` on homepage
* `WebSite` on root level
* `BreadcrumbList` on inner pages
* `Article` or `BlogPosting` on article pages
* `ProfilePage` on author pages
* `FAQPage` only where FAQ content is visibly present

### Rules

* structured data must match visible content,
* do not include misleading schema,
* validate with Google Rich Results Test.

---

## 9. Content Strategy

Content must be written for real users first.

### Rules for article content

* original,
* expert,
* practical,
* clear,
* useful,
* directly aligned with real customer questions.

Each article should include:

* clear answer or summary near the top,
* deeper explanation,
* practical examples,
* author information,
* publish date,
* update date,
* optional references or sources,
* relevant CTA.

Avoid generic AI-flavored filler content.

---

## 10. Articles / Insights Section

The site must include a proper article system.

### Functional requirements

* article listing page,
* article detail page,
* filtering by tags and/or categories,
* related articles,
* featured article support,
* author pages,
* RSS feed,
* SEO metadata per article,
* Open Graph data per article.

### Recommended article data model

* `title`
* `slug`
* `excerpt`
* `seoTitle`
* `metaDescription`
* `coverImage`
* `body`
* `author`
* `tags`
* `category`
* `status` (`draft`, `published`, `archived`)
* `publishedAt`
* `updatedAt`
* `canonicalUrl`
* `ogImage`
* `faqItems` (optional)
* `noindex` (optional)

---

## 11. REST API for Article Publishing

The site must include a secured REST API for managing article content.

### Minimum endpoints

* `POST /api/articles`
* `PUT /api/articles/{id}`
* `DELETE /api/articles/{id}` or archive equivalent
* `POST /api/articles/{id}/publish`
* `POST /api/articles/{id}/unpublish`

### Security requirements

* authentication via **API key in HTTP header**, never in URL,
* HTTPS only,
* rate limiting,
* audit logging for security events,
* input validation,
* content sanitization,
* method restrictions,
* proper status codes including `429 Too Many Requests`,
* secrets must not be stored in repository,
* support secret rotation,
* preferably support scoped API keys,
* optionally support HMAC signing and/or IP allowlist for write endpoints.

---

## 12. Performance Requirements

The site must be visually rich **without compromising speed**.

### Target performance metrics

* **LCP <= 2.5s**
* **INP <= 200ms**
* **CLS <= 0.1**

### Performance rules

* optimize all images,
* lazy-load only non-critical assets,
* avoid heavy animations on mobile,
* avoid unnecessary JavaScript,
* avoid autoplay-heavy hero video,
* keep main content immediately available,
* keep the site lean and fast.

Beauty is required. Slowness is not.

---

## 13. Images, Open Graph and Multimodal Readiness

Each important page should have:

* strong Open Graph image,
* relevant supporting imagery,
* meaningful `alt` text,
* images that support content understanding rather than decoration only.

### Rules

* alt text must be descriptive and natural,
* do not stuff keywords into alt text,
* images should reinforce trust and clarity.

---

## 14. Optional AI Agent Layer

Optionally add an **`/llms.txt`** file at the domain root.

This should be treated as a bonus layer, not a core SEO strategy.

### Suggested content

* short company description,
* links to main pages,
* links to services,
* links to article hub,
* hints to the most relevant content areas.

---

## 15. Technical Quality Requirements

The final implementation must include:

* clean component architecture,
* responsive behavior across devices,
* accessibility basics fully respected,
* semantic HTML,
* proper heading hierarchy,
* clean metadata implementation,
* no broken internal links,
* clear error handling for API endpoints,
* maintainable codebase for future expansion.

---

## 16. Accessibility Requirements

Minimum accessibility baseline:

* sufficient contrast,
* keyboard navigability,
* semantic headings,
* accessible forms,
* visible focus states,
* reduced motion support where appropriate,
* meaningful labels for interactive elements.

Accessibility is not optional polish.
It is part of professional quality.

---

## 17. Acceptance Criteria

The developer should deliver a website where:

* homepage and key landing pages are fully indexable,
* main content is present in HTML,
* website is clearly mobile-first,
* design is premium and visually distinctive,
* site remains fast on mobile,
* structured data is valid,
* `robots.txt`, `sitemap.xml`, and article feed work correctly,
* articles can be managed through secured REST API,
* publishing articles updates metadata surfaces appropriately,
* internal linking is crawlable,
* the final result feels like a serious premium AI company, not a recycled template.

---

## 18. Final Direction for Developer

Build a **premium, content-first, mobile-first Next.js website** for **PromptAI s.r.o.** that is:

* visually striking,
* technically clean,
* SEO-ready,
* AI-search-friendly through strong fundamentals,
* fast,
* structured,
* secure,
* and ready for long-term content growth through an article publishing API.

The website should feel like a modern AI company with real competence and real taste.
Not like another inflated landing page assembled from trend fragments and empty claims.
