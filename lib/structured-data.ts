import { siteConfig } from "@/content/site";
import type { Article, FaqItem } from "@/lib/articles";
import { articlePath } from "@/lib/articles";
import { getAuthorBySlug, type Author } from "@/content/authors";
import { absoluteUrl } from "@/lib/url";

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: "cs-CZ",
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url
    }
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    email: siteConfig.email,
    address: {
      "@type": "PostalAddress",
      addressCountry: siteConfig.address.country,
      addressLocality: siteConfig.address.locality,
      addressRegion: siteConfig.address.region
    },
    sameAs: siteConfig.socialLinks
  };
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href)
    }))
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

export function articleSchema(article: Article) {
  const author = getAuthorBySlug(article.author);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: article.ogImage ? absoluteUrl(article.ogImage) : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: absoluteUrl(articlePath(article)),
    author: {
      "@type": "Person",
      name: author?.name || article.author,
      url: author ? absoluteUrl(`/autori/${author.slug}`) : undefined
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url
    }
  };
}

export function profilePageSchema(author: Author) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: author.name,
    url: absoluteUrl(`/autori/${author.slug}`),
    mainEntity: {
      "@type": "Person",
      name: author.name,
      jobTitle: author.role,
      description: author.bio,
      knowsAbout: author.expertise,
      sameAs: author.sameAs
    }
  };
}
