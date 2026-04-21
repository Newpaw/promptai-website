"use client";

import type { Article, ArticleStatus } from "@/lib/articles";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { isImageUrl, isVideoUrl } from "@/lib/media-utils";

type AdminArticle = Article & { readonly?: boolean };
type ApiIssue = { path: string; message: string };
type ApiErrorPayload = { error?: string; issues?: ApiIssue[] };

type ArticleForm = {
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  coverImage: string;
  ogImage: string;
  body: string;
  author: string;
  tags: string;
  category: string;
  status: ArticleStatus;
  featured: boolean;
  noindex: boolean;
};

const emptyForm: ArticleForm = {
  title: "",
  slug: "",
  excerpt: "",
  seoTitle: "",
  metaDescription: "",
  coverImage: "",
  ogImage: "",
  body: "## Kratka odpoved\n\nDoplnte jasnou odpoved pro ctenare hned na zacatek clanku.\n\n## Hlubsi vysvetleni\n\nDoplnte prakticke vysvetleni, priklady a konkretni doporuceni pro firmu.",
  author: "tym-promptai",
  tags: "",
  category: "AI strategie",
  status: "draft",
  featured: false,
  noindex: false
};

function toForm(article: AdminArticle): ArticleForm {
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    seoTitle: article.seoTitle,
    metaDescription: article.metaDescription,
    coverImage: article.coverImage || "",
    ogImage: article.ogImage || "",
    body: article.body,
    author: article.author,
    tags: article.tags.join(", "),
    category: article.category,
    status: article.status,
    featured: Boolean(article.featured),
    noindex: Boolean(article.noindex)
  };
}

function toPayload(form: ArticleForm) {
  return {
    title: form.title,
    slug: form.slug,
    excerpt: form.excerpt,
    seoTitle: form.seoTitle,
    metaDescription: form.metaDescription,
    coverImage: form.coverImage || undefined,
    ogImage: form.ogImage || form.coverImage || undefined,
    body: form.body,
    author: form.author,
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    category: form.category,
    status: form.status,
    featured: form.featured,
    noindex: form.noindex,
    canonicalUrl: `/clanky/${form.slug}`
  };
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = true
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-white">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        required={required}
        className="mt-2 min-h-11 w-full rounded-md border border-white/12 bg-white/5 px-3 text-white outline-none focus:border-signal-cyan"
      />
    </div>
  );
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

function errorMessage(data: ApiErrorPayload, fallback: string) {
  if (data.issues?.length) {
    return `${data.error || fallback}: ${data.issues
      .map((issue) => `${issue.path}: ${issue.message}`)
      .join("; ")}`;
  }
  return data.error || fallback;
}

export function ArticlesManager() {
  const router = useRouter();
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [selected, setSelected] = useState<AdminArticle | null>(null);
  const [form, setForm] = useState<ArticleForm>(emptyForm);
  const [media, setMedia] = useState<{ name: string; url: string; type?: string }[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validationIssues, setValidationIssues] = useState<ApiIssue[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewSeen, setPreviewSeen] = useState(false);
  const [credentials, setCredentials] = useState({
    currentPassword: "",
    username: "",
    newPassword: ""
  });

  const selectedReadonly = Boolean(selected?.readonly);
  const previewHtml = useMemo(() => renderMarkdownToHtml(form.body || ""), [form.body]);
  const previewTags = useMemo(
    () =>
      form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags]
  );
  const statusCounts = useMemo(
    () =>
      articles.reduce(
        (acc, article) => {
          acc[article.status] += 1;
          return acc;
        },
        { draft: 0, published: 0, archived: 0 } as Record<ArticleStatus, number>
      ),
    [articles]
  );

  const loadArticles = useCallback(async () => {
    const response = await fetch("/api/articles?includeDrafts=1", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/admin/login");
      return;
    }
    const data = (await response.json()) as { articles: AdminArticle[] };
    setArticles(data.articles);
  }, [router]);

  const loadMedia = useCallback(async () => {
    const response = await fetch("/api/media", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { media: { name: string; url: string; type?: string }[] };
    setMedia(data.media);
  }, []);

  useEffect(() => {
    void loadArticles();
    void loadMedia();
  }, [loadArticles, loadMedia]);

  function updateForm<K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setPreviewSeen(showPreview);
  }

  function updateTitle(value: string) {
    setForm((current) => ({
      ...current,
      title: value,
      slug: current.slug ? current.slug : slugify(value),
      seoTitle: current.seoTitle ? current.seoTitle : value
    }));
    setPreviewSeen(showPreview);
  }

  function selectArticle(article: AdminArticle) {
    setSelected(article);
    setForm(toForm(article));
    setMessage("");
    setError("");
    setValidationIssues([]);
    setShowPreview(false);
    setPreviewSeen(false);
  }

  function createNew() {
    setSelected(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setValidationIssues([]);
    setShowPreview(false);
    setPreviewSeen(false);
  }

  async function saveArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedReadonly) return;
    setLoading(true);
    setMessage("");
    setError("");
    setValidationIssues([]);
    const response = await fetch(selected ? `/api/articles/${selected.id}` : "/api/articles", {
      method: selected ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(toPayload(form))
    });
    setLoading(false);
    const data = (await response.json()) as ApiErrorPayload & { article?: AdminArticle };
    if (!response.ok) {
      setValidationIssues(data.issues || []);
      setError(errorMessage(data, "Ulozeni se nepodarilo."));
      return;
    }
    if (!data.article) {
      setError("API nevratilo ulozeny clanek.");
      return;
    }
    setMessage(selected ? "Clanek byl ulozen." : "Clanek byl vytvoren.");
    setSelected(data.article);
    setForm(toForm(data.article));
    await loadArticles();
  }

  async function articleAction(action: "publish" | "unpublish" | "archive") {
    if (!selected || selectedReadonly) return;
    if (action === "publish" && !previewSeen) {
      setError("Pred publikaci nejdrive otevrete preview aktualni verze clanku.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");
    setValidationIssues([]);
    const endpoint =
      action === "archive" ? `/api/articles/${selected.id}` : `/api/articles/${selected.id}/${action}`;
    const response = await fetch(endpoint, { method: action === "archive" ? "DELETE" : "POST" });
    setLoading(false);
    const data = (await response.json()) as ApiErrorPayload & { article?: AdminArticle };
    if (!response.ok) {
      setValidationIssues(data.issues || []);
      setError(errorMessage(data, "Akce se nepodarila."));
      return;
    }
    if (!data.article) {
      setError("API nevratilo clanek po provedeni akce.");
      return;
    }
    setSelected(data.article);
    setForm(toForm(data.article));
    setMessage(action === "publish" ? "Clanek byl publikovan." : action === "unpublish" ? "Clanek je zpet v draftu." : "Clanek byl archivovan.");
    await loadArticles();
  }

  async function uploadMedia(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("file") as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    setLoading(true);
    setMessage("");
    setError("");
    setValidationIssues([]);
    const payload = new FormData();
    payload.append("file", file);
    const response = await fetch("/api/media", {
      method: "POST",
      body: payload
    });
    setLoading(false);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Upload se nepodaril.");
      return;
    }
    setMessage(`Soubor nahran: ${data.media.url}`);
    if (data.media.type?.startsWith("image/") || isImageUrl(data.media.url)) {
      updateForm("coverImage", form.coverImage || data.media.url);
      updateForm("ogImage", form.ogImage || data.media.url);
    } else if (data.media.type?.startsWith("video/") || isVideoUrl(data.media.url)) {
      updateForm("body", `${form.body.trim()}\n\nVideo: ${data.media.url}`);
    }
    input.value = "";
    await loadMedia();
  }

  async function changeCredentials(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setValidationIssues([]);
    const response = await fetch("/api/admin/credentials", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(credentials)
    });
    setLoading(false);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Zmena prihlaseni se nepodarila.");
      return;
    }
    setCredentials({ currentPassword: "", username: "", newPassword: "" });
    setMessage("Prihlasovaci udaje byly zmeneny.");
    router.refresh();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function togglePreview() {
    if (showPreview) {
      setShowPreview(false);
      return;
    }
    setShowPreview(true);
    setPreviewSeen(true);
    setError("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
      <aside className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">Clanky</h2>
            <p className="mt-1 text-sm text-white/56">
              Published {statusCounts.published} / Draft {statusCounts.draft} / Archived {statusCounts.archived}
            </p>
          </div>
          <button type="button" onClick={createNew} className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-graphite-950 hover:bg-signal-cyan">
            Novy
          </button>
        </div>
        <div className="mt-5 grid max-h-[720px] gap-2 overflow-auto pr-1">
          {articles.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => selectArticle(article)}
              className={`rounded-md border p-3 text-left transition ${
                selected?.id === article.id
                  ? "border-signal-cyan/60 bg-signal-cyan/10"
                  : "border-white/10 bg-white/[0.035] hover:border-white/22"
              }`}
            >
              <span className="block text-sm font-semibold text-white">{article.title}</span>
              <span className="mt-2 flex flex-wrap gap-2 text-xs text-white/52">
                <span>{article.status}</span>
                <span>{article.category}</span>
                {article.readonly ? <span className="text-signal-amber">readonly seed</span> : null}
              </span>
            </button>
          ))}
        </div>
      </aside>

      <div className="grid gap-6">
        <div className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-card">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h1 className="font-display text-3xl font-semibold text-white">
                {selected ? "Editor clanku" : "Novy clanek"}
              </h1>
              {selectedReadonly ? (
                <p className="mt-2 text-sm text-signal-amber">
                  Tento clanek je seed obsah ze zdrojoveho kodu. V adminu je pouze ke cteni.
                </p>
              ) : null}
            </div>
            <button type="button" onClick={logout} className="rounded-md border border-white/12 px-3 py-2 text-sm font-semibold text-white/72 hover:border-signal-cyan/50">
              Odhlasit
            </button>
          </div>

          {message ? <p className="mb-5 rounded-md border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm text-emerald-100">{message}</p> : null}
          {error ? <p className="mb-5 rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}
          {validationIssues.length ? (
            <div className="mb-5 rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-100">
              <p className="font-semibold">Opravte tato pole:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {validationIssues.map((issue) => (
                  <li key={`${issue.path}-${issue.message}`}>
                    <span className="font-semibold">{issue.path}</span>: {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <form onSubmit={saveArticle} className="grid gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Title" value={form.title} onChange={updateTitle} />
              <Field label="Slug" value={form.slug} onChange={(value) => updateForm("slug", value)} />
              <Field label="SEO title" value={form.seoTitle} onChange={(value) => updateForm("seoTitle", value)} />
              <Field label="Category" value={form.category} onChange={(value) => updateForm("category", value)} />
              <Field label="Author slug" value={form.author} onChange={(value) => updateForm("author", value)} />
              <Field label="Tags comma separated" value={form.tags} onChange={(value) => updateForm("tags", value)} />
              <Field label="Cover image URL" value={form.coverImage} onChange={(value) => updateForm("coverImage", value)} required={false} />
              <Field label="OG image URL" value={form.ogImage} onChange={(value) => updateForm("ogImage", value)} required={false} />
            </div>

            <div>
              <label htmlFor="excerpt" className="text-sm font-semibold text-white">
                Excerpt
              </label>
              <textarea id="excerpt" value={form.excerpt} onChange={(event) => updateForm("excerpt", event.target.value)} rows={3} required className="mt-2 w-full rounded-md border border-white/12 bg-white/5 px-3 py-3 text-white outline-none focus:border-signal-cyan" />
            </div>

            <div>
              <label htmlFor="metaDescription" className="text-sm font-semibold text-white">
                Meta description
              </label>
              <textarea id="metaDescription" value={form.metaDescription} onChange={(event) => updateForm("metaDescription", event.target.value)} rows={3} required className="mt-2 w-full rounded-md border border-white/12 bg-white/5 px-3 py-3 text-white outline-none focus:border-signal-cyan" />
            </div>

            <div>
              <label htmlFor="body" className="text-sm font-semibold text-white">
                Body Markdown
              </label>
              <textarea id="body" value={form.body} onChange={(event) => updateForm("body", event.target.value)} rows={18} required className="mt-2 w-full rounded-md border border-white/12 bg-white/5 px-3 py-3 font-mono text-sm text-white outline-none focus:border-signal-cyan" />
            </div>

            <div className="grid gap-4 rounded-md border border-white/10 bg-white/[0.035] p-4 sm:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold text-white">
                Status
                <select value={form.status} onChange={(event) => updateForm("status", event.target.value as ArticleStatus)} className="min-h-11 rounded-md border border-white/12 bg-graphite-900 px-3 text-white outline-none focus:border-signal-cyan">
                  <option value="draft">draft</option>
                  <option value="published">published</option>
                  <option value="archived">archived</option>
                </select>
              </label>
              <label className="flex items-center gap-3 text-sm font-semibold text-white">
                <input type="checkbox" checked={form.featured} onChange={(event) => updateForm("featured", event.target.checked)} className="size-4 accent-signal-cyan" />
                Featured
              </label>
              <label className="flex items-center gap-3 text-sm font-semibold text-white">
                <input type="checkbox" checked={form.noindex} onChange={(event) => updateForm("noindex", event.target.checked)} className="size-4 accent-signal-cyan" />
                Noindex
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={loading || selectedReadonly} className="rounded-md bg-white px-4 py-3 text-sm font-semibold text-graphite-950 hover:bg-signal-cyan disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? "Pracuji..." : selected ? "Ulozit clanek" : "Vytvorit clanek"}
              </button>
              <button type="button" onClick={togglePreview} className="rounded-md border border-signal-cyan/35 px-4 py-3 text-sm font-semibold text-signal-cyan hover:bg-signal-cyan/10">
                {showPreview ? "Skryt preview" : "Zobrazit preview"}
              </button>
              <button type="button" disabled={!selected || loading || selectedReadonly || !previewSeen} onClick={() => articleAction("publish")} className="rounded-md border border-white/12 px-4 py-3 text-sm font-semibold text-white/74 hover:border-signal-cyan/50 disabled:cursor-not-allowed disabled:opacity-50">
                Publikovat
              </button>
              <button type="button" disabled={!selected || loading || selectedReadonly} onClick={() => articleAction("unpublish")} className="rounded-md border border-white/12 px-4 py-3 text-sm font-semibold text-white/74 hover:border-signal-cyan/50 disabled:cursor-not-allowed disabled:opacity-50">
                Zpet do draftu
              </button>
              <button type="button" disabled={!selected || loading || selectedReadonly} onClick={() => articleAction("archive")} className="rounded-md border border-red-400/30 px-4 py-3 text-sm font-semibold text-red-100 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50">
                Archivovat
              </button>
            </div>
          </form>

          {!previewSeen ? (
            <p className="mt-4 rounded-md border border-signal-amber/25 bg-signal-amber/10 p-3 text-sm text-signal-amber">
              Pred publikaci otevrete preview, zkontrolujte titulek, excerpt, obrazek a formatovani obsahu.
            </p>
          ) : null}

          {showPreview ? (
            <section className="mt-6 overflow-hidden rounded-lg border border-signal-cyan/25 bg-graphite-950/70">
              <div className="border-b border-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-signal-cyan">Article preview</p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-white">
                  {form.title || "Bez titulku"}
                </h2>
                <p className="mt-4 text-base leading-7 text-white/68">
                  {form.excerpt || "Bez perexu."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/52">
                  <span>{form.category || "Bez kategorie"}</span>
                  <span>{form.author || "Bez autora"}</span>
                  {previewTags.map((tag) => (
                    <span key={tag} className="rounded-full border border-white/12 px-2 py-1">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              {form.coverImage && isVideoUrl(form.coverImage) ? (
                <video src={form.coverImage} className="aspect-video w-full bg-black object-contain" controls preload="metadata" />
              ) : form.coverImage ? (
                <Image
                  src={form.coverImage}
                  alt={`Preview obrazek clanku ${form.title || ""}`}
                  width={1280}
                  height={720}
                  className="aspect-video w-full object-cover"
                  unoptimized
                />
              ) : null}
              <div className="p-5">
                <div className="prose prose-invert prose-promptai" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </div>
            </section>
          ) : null}
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-card">
            <h2 className="font-display text-2xl font-semibold text-white">Media</h2>
            <p className="mt-2 text-sm leading-6 text-white/58">Podporovane typy: jpg, png, webp, gif, svg, mp4, webm. Limit je 20 MB.</p>
            <form onSubmit={uploadMedia} className="mt-5 grid gap-3">
              <input name="file" type="file" accept="image/*,video/mp4,video/webm" className="block w-full rounded-md border border-white/12 bg-white/5 p-3 text-sm text-white file:mr-4 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-2 file:text-sm file:font-semibold file:text-graphite-950" />
              <button type="submit" disabled={loading} className="min-h-11 rounded-md bg-white px-4 py-3 text-sm font-semibold text-graphite-950 hover:bg-signal-cyan disabled:opacity-50">
                Nahrat soubor
              </button>
            </form>
            <div className="mt-5 grid gap-2">
              {media.slice(0, 8).map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => {
                    if (item.type?.startsWith("image/") || isImageUrl(item.url)) {
                      updateForm("coverImage", item.url);
                      updateForm("ogImage", form.ogImage || item.url);
                    } else {
                      updateForm("body", `${form.body.trim()}\n\nVideo: ${item.url}`);
                    }
                  }}
                  className="rounded-md border border-white/10 px-3 py-2 text-left text-sm text-white/70 hover:border-signal-cyan/50"
                >
                  <span className="block font-semibold text-white/82">{item.name}</span>
                  <span className="block text-xs text-white/48">{item.type || "media"} / {item.url}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-card">
            <h2 className="font-display text-2xl font-semibold text-white">Zmena prihlaseni</h2>
            <p className="mt-2 text-sm leading-6 text-white/58">
              Prvni jmeno a heslo vzniknou z `.env`; po zmene se ulozi hash do SQLite databaze v `.data/promptai.db`.
            </p>
            <form onSubmit={changeCredentials} className="mt-5 grid gap-4">
              <Field label="Soucasne heslo" type="password" value={credentials.currentPassword} onChange={(value) => setCredentials((current) => ({ ...current, currentPassword: value }))} />
              <Field label="Nove uzivatelske jmeno" value={credentials.username} onChange={(value) => setCredentials((current) => ({ ...current, username: value }))} />
              <Field label="Nove heslo" type="password" value={credentials.newPassword} onChange={(value) => setCredentials((current) => ({ ...current, newPassword: value }))} />
              <button type="submit" disabled={loading} className="min-h-11 rounded-md border border-white/12 px-4 py-3 text-sm font-semibold text-white/78 hover:border-signal-cyan/50 disabled:opacity-50">
                Zmenit prihlaseni
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
