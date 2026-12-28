// import { useEffect, useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Tag } from 'lucide-react';
// import { supabase } from '@/lib/supabase';
// import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
// import { AdminModal, ConfirmDialog, ImageUploader, Toolbar, Toggle } from '@/components/admin/AdminUI';
// import { logActivity, deleteStoredFile } from '@/services/storage';
// import { getErrorMessage, formatDate, slugify } from '@/lib/utils';
// import { NEWS_CATEGORIES } from '@/lib/constants';
// import type { NewsArticle } from '@/lib/types';

// interface ArticleFormValues {
//   title: string;
//   slug: string;
//   excerpt: string;
//   content: string;
//   category: string;
//   published_at: string;
// }

// export function AdminNewsPage() {
//   const { data: articles, loading, error } = useContent<NewsArticle>('news', {
//     order: { column: 'created_at', ascending: false },
//   });
//   const [rows, setRows] = useState<NewsArticle[]>([]);
//   useEffect(() => setRows(articles), [articles]);

//   const [search, setSearch] = useState('');
//   const [categoryFilter, setCategoryFilter] = useState('All');
//   const [editing, setEditing] = useState<NewsArticle | null>(null);
//   const [creating, setCreating] = useState(false);
//   const [deleting, setDeleting] = useState<NewsArticle | null>(null);
//   const [busy, setBusy] = useState(false);
//   const [actionError, setActionError] = useState<string | null>(null);

//   const filtered = rows.filter((a) => {
//     const matchesSearch =
//       a.title.toLowerCase().includes(search.toLowerCase()) ||
//       a.slug.includes(slugify(search));
//     const matchesCategory = categoryFilter === 'All' || a.category === categoryFilter;
//     return matchesSearch && matchesCategory;
//   });

//   const togglePublished = async (article: NewsArticle) => {
//     setActionError(null);
//     const { error: err } = await supabase
//       .from('news')
//       .update({ is_published: !article.is_published })
//       .eq('id', article.id);
//     if (err) {
//       setActionError(getErrorMessage(err));
//       return;
//     }
//     await logActivity(article.is_published ? 'Unpublished' : 'Published', 'article', article.id, {
//       title: article.title,
//     });
//     setRows((r) => r.map((x) => (x.id === article.id ? { ...x, is_published: !x.is_published } : x)));
//   };

//   const handleDelete = async () => {
//     if (!deleting) return;
//     setBusy(true);
//     const { error: err } = await supabase.from('news').delete().eq('id', deleting.id);
//     setBusy(false);
//     if (err) {
//       setActionError(getErrorMessage(err));
//       setDeleting(null);
//       return;
//     }
//     await logActivity('Deleted', 'article', deleting.id, { title: deleting.title });
//     await deleteStoredFile(deleting.image_url);
//     setRows((r) => r.filter((x) => x.id !== deleting.id));
//     setDeleting(null);
//   };

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="font-display text-2xl font-bold text-dark-900">News & Updates</h1>
//           <p className="text-sm text-gray-500">Create and manage website news articles.</p>
//         </div>
//         <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
//           <Plus className="h-4 w-4" /> New Article
//         </button>
//       </div>

//       <Toolbar search={search} onSearch={setSearch} placeholder="Search articles…">
//         <select
//           value={categoryFilter}
//           onChange={(e) => setCategoryFilter(e.target.value)}
//           className="input !w-48"
//           aria-label="Filter by category"
//         >
//           <option value="All">All categories</option>
//           {NEWS_CATEGORIES.map((c) => (
//             <option key={c} value={c}>{c}</option>
//           ))}
//         </select>
//       </Toolbar>

//       {actionError && (
//         <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
//       )}

//       {loading ? (
//         <Spinner label="Loading articles…" />
//       ) : error ? (
//         <ErrorState message={error} />
//       ) : filtered.length === 0 ? (
//         <EmptyState
//           title={search || categoryFilter !== 'All' ? 'No matches found' : 'No articles yet'}
//           description={search || categoryFilter !== 'All' ? 'Try different filters.' : 'Create your first article.'}
//         />
//       ) : (
//         <div className="card overflow-x-auto">
//           <table className="w-full min-w-[760px]">
//             <thead className="border-b border-gray-100 bg-gray-50">
//               <tr>
//                 <th className="table-th">Article</th>
//                 <th className="table-th">Category</th>
//                 <th className="table-th">Published</th>
//                 <th className="table-th">Status</th>
//                 <th className="table-th text-right">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-100">
//               {filtered.map((article) => (
//                 <tr key={article.id} className="hover:bg-gray-50/60">
//                   <td className="table-td">
//                     <div className="flex items-center gap-3">
//                       {article.image_url ? (
//                         <img src={article.image_url} alt="" className="h-11 w-16 rounded-lg object-cover" />
//                       ) : (
//                         <span className="flex h-11 w-16 items-center justify-center rounded-lg bg-primary-50 text-primary-400">
//                           <Tag className="h-4 w-4" />
//                         </span>
//                       )}
//                       <div className="min-w-0">
//                         <p className="max-w-xs truncate font-semibold">{article.title}</p>
//                         <p className="truncate text-xs text-gray-400">/{article.slug}</p>
//                       </div>
//                     </div>
//                   </td>
//                   <td className="table-td">
//                     <span className="badge bg-primary-50 text-primary-700">{article.category}</span>
//                   </td>
//                   <td className="table-td whitespace-nowrap text-xs text-gray-500">
//                     {formatDate(article.published_at)}
//                   </td>
//                   <td className="table-td">
//                     <button
//                       onClick={() => togglePublished(article)}
//                       className={`badge ${article.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
//                     >
//                       {article.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
//                       {article.is_published ? 'Published' : 'Draft'}
//                     </button>
//                   </td>
//                   <td className="table-td">
//                     <div className="flex justify-end gap-1.5">
//                       <button
//                         onClick={() => setEditing(article)}
//                         className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
//                         aria-label={`Edit ${article.title}`}
//                       >
//                         <Pencil className="h-4 w-4" />
//                       </button>
//                       <button
//                         onClick={() => setDeleting(article)}
//                         className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
//                         aria-label={`Delete ${article.title}`}
//                       >
//                         <Trash2 className="h-4 w-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {(creating || editing) && (
//         <ArticleFormModal
//           existing={editing}
//           onClose={() => {
//             setCreating(false);
//             setEditing(null);
//           }}
//           onSaved={(saved) => {
//             setRows((r) => {
//               const exists = r.some((x) => x.id === saved.id);
//               return exists ? r.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...r];
//             });
//             setCreating(false);
//             setEditing(null);
//           }}
//         />
//       )}

//       {deleting && (
//         <ConfirmDialog
//           title="Delete article"
//           message={`Delete "${deleting.title}"? This cannot be undone.`}
//           busy={busy}
//           onCancel={() => setDeleting(null)}
//           onConfirm={handleDelete}
//         />
//       )}
//     </div>
//   );
// }

// function ArticleFormModal({
//   existing,
//   onClose,
//   onSaved,
// }: {
//   existing: NewsArticle | null;
//   onClose: () => void;
//   onSaved: (a: NewsArticle) => void;
// }) {
//   const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
//   const [isPublished, setIsPublished] = useState(existing?.is_published ?? false);
//   const [serverError, setServerError] = useState<string | null>(null);
//   const {
//     register,
//     handleSubmit,
//     watch,
//     setValue,
//     formState: { errors, isSubmitting },
//   } = useForm<ArticleFormValues>({
//     defaultValues: {
//       title: existing?.title ?? '',
//       slug: existing?.slug ?? '',
//       excerpt: existing?.excerpt ?? '',
//       content: existing?.content ?? '',
//       category: existing?.category ?? NEWS_CATEGORIES[0],
//       published_at: existing?.published_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
//     },
//   });

//   const title = watch('title');

//   const onSubmit = async (values: ArticleFormValues) => {
//     setServerError(null);
//     const slug = values.slug || slugify(values.title);
//     const payload = {
//       title: values.title,
//       slug,
//       excerpt: values.excerpt,
//       content: values.content,
//       category: values.category,
//       image_url: imageUrl,
//       is_published: isPublished,
//       published_at: new Date(values.published_at).toISOString(),
//     };
//     const { data: saved, error: err } = existing
//       ? await supabase.from('news').update(payload).eq('id', existing.id).select().single()
//       : await supabase.from('news').insert(payload).select().single();
//     if (err || !saved) {
//       setServerError(err ? getErrorMessage(err) : 'Save failed. Please try again.');
//       return;
//     }
//     await logActivity(existing ? 'Updated' : 'Created', 'article', saved.id, { title: saved.title });
//     onSaved(saved as NewsArticle);
//   };

//   return (
//     <AdminModal title={existing ? 'Edit Article' : 'New Article'} onClose={onClose} wide>
//       <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
//         <div className="grid gap-4 sm:grid-cols-2">
//           <div className="sm:col-span-2">
//             <label htmlFor="a-title" className="label">Title *</label>
//             <input
//               id="a-title"
//               className="input"
//               {...register('title', {
//                 required: 'Title is required',
//                 onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
//                   if (!existing && !watch('slug') && e.target.value) {
//                     setValue('slug', slugify(e.target.value));
//                   }
//                 },
//               })}
//             />
//             {errors.title && <p className="error-text">{errors.title.message}</p>}
//           </div>
//           <div>
//             <label htmlFor="a-slug" className="label">URL Slug</label>
//             <input id="a-slug" className="input" placeholder="auto-generated-from-title" {...register('slug')} />
//           </div>
//           <div>
//             <label htmlFor="a-category" className="label">Category</label>
//             <select id="a-category" className="input" {...register('category')}>
//               {NEWS_CATEGORIES.map((c) => (
//                 <option key={c} value={c}>{c}</option>
//               ))}
//             </select>
//           </div>
//           <div className="sm:col-span-2">
//             <label htmlFor="a-excerpt" className="label">Excerpt / Summary *</label>
//             <textarea
//               id="a-excerpt"
//               rows={2}
//               className="input resize-y"
//               {...register('excerpt', { required: 'Excerpt is required' })}
//             />
//             {errors.excerpt && <p className="error-text">{errors.excerpt.message}</p>}
//           </div>
//           <div className="sm:col-span-2">
//             <label htmlFor="a-content" className="label">Article Content *</label>
//             <textarea
//               id="a-content"
//               rows={8}
//               className="input resize-y"
//               placeholder="Write the article content. Separate paragraphs with a blank line."
//               {...register('content', { required: 'Content is required' })}
//             />
//             {errors.content && <p className="error-text">{errors.content.message}</p>}
//           </div>
//           <div>
//             <label htmlFor="a-date" className="label">Publication Date</label>
//             <input id="a-date" type="date" className="input" {...register('published_at')} />
//           </div>
//           <div className="flex items-end pb-1">
//             <Toggle checked={isPublished} onChange={setIsPublished} label="Published on website" />
//           </div>
//           <div className="sm:col-span-2">
//             <ImageUploader
//               bucket="news-images"
//               value={imageUrl}
//               onChange={setImageUrl}
//               label="Featured Image"
//             />
//           </div>
//         </div>
//         {serverError && (
//           <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>
//         )}
//         <div className="flex justify-end gap-3 pt-2">
//           <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">
//             Cancel
//           </button>
//           <button type="submit" disabled={isSubmitting} className="btn-primary !py-2.5">
//             {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Create Article'}
//           </button>
//         </div>
//       </form>
//     </AdminModal>
//   );
// }

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Tag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { getErrorMessage, formatDate, slugify } from '@/lib/utils';
import { NEWS_CATEGORIES } from '@/lib/constants';
import type { NewsArticle } from '@/lib/types';

const ARTICLE_EDITOR_TAGS = new Set([
  'p', 'div', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'sub', 'sup',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'span', 'font',
]);

function escapeEditorHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeEditorUrl(value: string, image = false) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed, window.location.origin);
    const allowed = image
      ? ['http:', 'https:']
      : ['http:', 'https:', 'mailto:', 'tel:'];
    return allowed.includes(url.protocol) ? trimmed : '';
  } catch {
    return '';
  }
}

function sanitizeArticleHtml(html: string): string {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const allowedStyles = new Set([
    'font-family', 'font-size', 'color', 'background-color', 'text-align',
    'font-weight', 'font-style', 'text-decoration', 'width', 'height',
    'max-width', 'border', 'border-collapse', 'padding', 'margin',
  ]);

  const cleanNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return escapeEditorHtml(node.textContent ?? '');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const element = node as HTMLElement;
    const tag = element.tagName.toLowerCase();
    if (['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'input', 'button'].includes(tag)) {
      return '';
    }

    const children = Array.from(element.childNodes).map(cleanNode).join('');
    if (!ARTICLE_EDITOR_TAGS.has(tag)) return children;

    const attributes: string[] = [];
    const addAttribute = (name: string, value: string) => {
      attributes.push(`${name}=\"${escapeEditorHtml(value)}\"`);
    };

    if (tag === 'a') {
      const href = safeEditorUrl(element.getAttribute('href') ?? '');
      if (href) {
        addAttribute('href', href);
        addAttribute('target', '_blank');
        addAttribute('rel', 'noopener noreferrer');
      }
      const title = element.getAttribute('title');
      if (title) addAttribute('title', title);
    }

    if (tag === 'img') {
      const src = safeEditorUrl(element.getAttribute('src') ?? '', true);
      if (!src) return '';
      addAttribute('src', src);
      addAttribute('alt', element.getAttribute('alt') ?? '');
      addAttribute('loading', 'lazy');
    }

    if (tag === 'font') {
      for (const attr of ['face', 'size', 'color']) {
        const value = element.getAttribute(attr);
        if (value && !/[<>\"']/.test(value)) addAttribute(attr, value);
      }
    }

    if (['th', 'td'].includes(tag)) {
      for (const attr of ['colspan', 'rowspan', 'scope']) {
        const value = element.getAttribute(attr);
        if (value && /^[a-z0-9-]+$/i.test(value)) addAttribute(attr, value);
      }
    }

    const style = element.getAttribute('style');
    if (style) {
      const safeDeclarations = style.split(';').flatMap((declaration) => {
        const separator = declaration.indexOf(':');
        if (separator < 0) return [];
        const property = declaration.slice(0, separator).trim().toLowerCase();
        const value = declaration.slice(separator + 1).trim();
        if (!allowedStyles.has(property) || !value || /url\s*\(|expression|[<>]/i.test(value)) return [];
        return [`${property}: ${value}`];
      });
      if (safeDeclarations.length) addAttribute('style', safeDeclarations.join('; '));
    }

    if (['br', 'hr', 'img'].includes(tag)) return `<${tag}${attributes.length ? ` ${attributes.join(' ')}` : ''} />`;
    return `<${tag}${attributes.length ? ` ${attributes.join(' ')}` : ''}>${children}</${tag}>`;
  };

  return Array.from(parsed.body.childNodes).map(cleanNode).join('');
}

function prepareArticleContent(content: string): string {
  if (!content) return '';
  const looksLikeHtml = /<(p|div|br|h[1-6]|ul|ol|li|table|img|a|blockquote|pre|span|strong|b|em|i|u)\b/i.test(content);
  if (looksLikeHtml) return sanitizeArticleHtml(content);
  return content
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeEditorHtml(paragraph).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

interface ArticleFormValues {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  published_at: string;
}

export function AdminNewsPage() {
  const { data: articles, loading, error } = useContent<NewsArticle>('news', {
    order: { column: 'created_at', ascending: false },
  });
  const [rows, setRows] = useState<NewsArticle[]>([]);
  useEffect(() => setRows(articles), [articles]);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<NewsArticle | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<NewsArticle | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = rows.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.slug.includes(slugify(search));
    const matchesCategory = categoryFilter === 'All' || a.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const togglePublished = async (article: NewsArticle) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('news')
      .update({ is_published: !article.is_published })
      .eq('id', article.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(article.is_published ? 'Unpublished' : 'Published', 'article', article.id, {
      title: article.title,
    });
    setRows((r) => r.map((x) => (x.id === article.id ? { ...x, is_published: !x.is_published } : x)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('news').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    await logActivity('Deleted', 'article', deleting.id, { title: deleting.title });
    await deleteStoredFile(deleting.image_url);
    setRows((r) => r.filter((x) => x.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">News & Updates</h1>
          <p className="text-sm text-gray-500">Create and manage website news articles.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search articles…">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input !w-48"
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {NEWS_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Toolbar>

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading articles…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search || categoryFilter !== 'All' ? 'No matches found' : 'No articles yet'}
          description={search || categoryFilter !== 'All' ? 'Try different filters.' : 'Create your first article.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">Article</th>
                <th className="table-th">Category</th>
                <th className="table-th">Published</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      {article.image_url ? (
                        <img src={article.image_url} alt="" className="h-11 w-16 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-11 w-16 items-center justify-center rounded-lg bg-primary-50 text-primary-400">
                          <Tag className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="max-w-xs truncate font-semibold">{article.title}</p>
                        <p className="truncate text-xs text-gray-400">/{article.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className="badge bg-primary-50 text-primary-700">{article.category}</span>
                  </td>
                  <td className="table-td whitespace-nowrap text-xs text-gray-500">
                    {formatDate(article.published_at)}
                  </td>
                  <td className="table-td">
                    <button
                      onClick={() => togglePublished(article)}
                      className={`badge ${article.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {article.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {article.is_published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setEditing(article)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`Edit ${article.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(article)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${article.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(creating || editing) && (
        <ArticleFormModal
          existing={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={(saved) => {
            setRows((r) => {
              const exists = r.some((x) => x.id === saved.id);
              return exists ? r.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...r];
            });
            setCreating(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete article"
          message={`Delete "${deleting.title}"? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function ArticleFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: NewsArticle | null;
  onClose: () => void;
  onSaved: (a: NewsArticle) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
  const [isPublished, setIsPublished] = useState(existing?.is_published ?? false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [contentHtml, setContentHtml] = useState(() => prepareArticleContent(existing?.content ?? ''));
  const [uploadingInlineImage, setUploadingInlineImage] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ArticleFormValues>({
    defaultValues: {
      title: existing?.title ?? '',
      slug: existing?.slug ?? '',
      excerpt: existing?.excerpt ?? '',
      content: prepareArticleContent(existing?.content ?? ''),
      category: existing?.category ?? NEWS_CATEGORIES[0],
      published_at: existing?.published_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = contentHtml;
    setValue('content', contentHtml, { shouldDirty: false, shouldValidate: false });
  }, []);

  const rememberEditorSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      savedSelectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  };

  const restoreEditorSelection = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const savedRange = savedSelectionRef.current;
    if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(savedRange);
    }
  };

  const syncEditorContent = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const hasText = Boolean(editor.innerText.trim());
    const hasEmbeddedContent = Boolean(editor.querySelector('img, table, hr'));
    const nextHtml = hasText || hasEmbeddedContent ? sanitizeArticleHtml(editor.innerHTML) : '';
    setContentHtml(nextHtml);
    setValue('content', nextHtml, { shouldDirty: true, shouldValidate: true });
    rememberEditorSelection();
  };

  const runEditorCommand = (command: string, value?: string) => {
    restoreEditorSelection();
    document.execCommand(command, false, value);
    syncEditorContent();
  };

  const insertEditorHtml = (html: string) => {
    restoreEditorSelection();
    document.execCommand('insertHTML', false, html);
    syncEditorContent();
  };

  const insertEditorTable = () => {
    const rowsInput = window.prompt('How many rows?', '3');
    if (rowsInput === null) return;
    const columnsInput = window.prompt('How many columns?', '3');
    if (columnsInput === null) return;
    const rows = Math.min(20, Math.max(1, Number.parseInt(rowsInput, 10) || 3));
    const columns = Math.min(12, Math.max(1, Number.parseInt(columnsInput, 10) || 3));
    const header = `<tr>${Array.from({ length: columns }, () => '<th scope=\"col\" style=\"border:1px solid #d1d5db;padding:8px;text-align:left\">Header</th>').join('')}</tr>`;
    const body = Array.from({ length: rows - 1 }, () => `<tr>${Array.from({ length: columns }, () => '<td style=\"border:1px solid #d1d5db;padding:8px\">&nbsp;</td>').join('')}</tr>`).join('');
    insertEditorHtml(`<table style=\"width:100%;border-collapse:collapse\"><tbody>${header}${body}</tbody></table><p><br /></p>`);
  };

  const handleInlineImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setServerError('Please select an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setServerError('Inline images must be 10 MB or smaller.');
      return;
    }

    setServerError(null);
    setUploadingInlineImage(true);
    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const filePath = `inline/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('news-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false, contentType: file.type });

    if (uploadError) {
      setServerError(getErrorMessage(uploadError));
      setUploadingInlineImage(false);
      return;
    }

    const { data } = supabase.storage.from('news-images').getPublicUrl(filePath);
    const imageHtml = `<p><img src=\"${escapeEditorHtml(data.publicUrl)}\" alt=\"${escapeEditorHtml(file.name)}\" style=\"max-width:100%;height:auto\" /></p>`;
    insertEditorHtml(imageHtml);
    setUploadingInlineImage(false);
  };

  const handleEditorPaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    const pastedHtml = event.clipboardData.getData('text/html');
    if (pastedHtml) {
      event.preventDefault();
      insertEditorHtml(sanitizeArticleHtml(pastedHtml));
      return;
    }
    const pastedText = event.clipboardData.getData('text/plain');
    if (pastedText) {
      event.preventDefault();
      restoreEditorSelection();
      document.execCommand('insertText', false, pastedText);
      syncEditorContent();
    }
  };

  const title = watch('title');

  const onSubmit = async (values: ArticleFormValues) => {
    setServerError(null);
    const slug = values.slug || slugify(values.title);
    const payload = {
      title: values.title,
      slug,
      excerpt: values.excerpt,
      content: sanitizeArticleHtml(values.content || ''),
      category: values.category,
      image_url: imageUrl,
      is_published: isPublished,
      published_at: new Date(values.published_at).toISOString(),
    };
    const { data: saved, error: err } = existing
      ? await supabase.from('news').update(payload).eq('id', existing.id).select().single()
      : await supabase.from('news').insert(payload).select().single();
    if (err || !saved) {
      setServerError(err ? getErrorMessage(err) : 'Save failed. Please try again.');
      return;
    }
    await logActivity(existing ? 'Updated' : 'Created', 'article', saved.id, { title: saved.title });
    onSaved(saved as NewsArticle);
  };

  return (
    <AdminModal title={existing ? 'Edit Article' : 'New Article'} onClose={onClose} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="a-title" className="label">Title *</label>
            <input
              id="a-title"
              className="input"
              {...register('title', {
                required: 'Title is required',
                onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                  if (!existing && !watch('slug') && e.target.value) {
                    setValue('slug', slugify(e.target.value));
                  }
                },
              })}
            />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>
          <div>
            <label htmlFor="a-slug" className="label">URL Slug</label>
            <input id="a-slug" className="input" placeholder="auto-generated-from-title" {...register('slug')} />
          </div>
          <div>
            <label htmlFor="a-category" className="label">Category</label>
            <select id="a-category" className="input" {...register('category')}>
              {NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="a-excerpt" className="label">Excerpt / Summary *</label>
            <textarea
              id="a-excerpt"
              rows={2}
              className="input resize-y"
              {...register('excerpt', { required: 'Excerpt is required' })}
            />
            {errors.excerpt && <p className="error-text">{errors.excerpt.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="a-content-editor" className="label">Article Content *</label>
            <input
              type="hidden"
              {...register('content', {
                validate: (value) => Boolean(
                  value?.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() || /<(img|table|hr)\b/i.test(value || '')
                ) || 'Content is required',
              })}
              value={contentHtml}
              readOnly
            />
            <div className="overflow-hidden rounded-lg border border-gray-300 bg-white">
              <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 p-2">
                <div className="flex flex-wrap items-center gap-1 border-r border-gray-300 pr-2">
                  <button type="button" title="Bold" aria-label="Bold" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('bold')} className="editor-tool font-bold">B</button>
                  <button type="button" title="Italic" aria-label="Italic" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('italic')} className="editor-tool italic">I</button>
                  <button type="button" title="Underline" aria-label="Underline" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('underline')} className="editor-tool underline">U</button>
                  <button type="button" title="Strikethrough" aria-label="Strikethrough" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('strikeThrough')} className="editor-tool line-through">S</button>
                  <button type="button" title="Superscript" aria-label="Superscript" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('superscript')} className="editor-tool">x²</button>
                  <button type="button" title="Subscript" aria-label="Subscript" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('subscript')} className="editor-tool">x₂</button>
                </div>

                <div className="flex flex-wrap items-center gap-1 border-r border-gray-300 pr-2">
                  <select aria-label="Text style" title="Text style" defaultValue="p" onMouseDown={rememberEditorSelection} onChange={(e) => { runEditorCommand('formatBlock', e.target.value); e.currentTarget.value = 'p'; }} className="editor-select">
                    <option value="p">Paragraph</option>
                    <option value="h1">Heading 1</option>
                    <option value="h2">Heading 2</option>
                    <option value="h3">Heading 3</option>
                    <option value="h4">Heading 4</option>
                    <option value="blockquote">Quote</option>
                    <option value="pre">Code block</option>
                  </select>
                  <select aria-label="Font family" title="Font family" defaultValue="Arial" onMouseDown={rememberEditorSelection} onChange={(e) => runEditorCommand('fontName', e.target.value)} className="editor-select">
                    <option value="Arial">Arial</option>
                    <option value="Georgia">Georgia</option>
                    <option value="'Times New Roman'">Times New Roman</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Tahoma">Tahoma</option>
                    <option value="'Trebuchet MS'">Trebuchet MS</option>
                    <option value="'Courier New'">Courier New</option>
                  </select>
                  <select aria-label="Font size" title="Font size" defaultValue="3" onMouseDown={rememberEditorSelection} onChange={(e) => runEditorCommand('fontSize', e.target.value)} className="editor-select">
                    <option value="2">Small</option>
                    <option value="3">Normal</option>
                    <option value="4">Large</option>
                    <option value="5">Larger</option>
                    <option value="7">Huge</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
                  <button type="button" title="Bulleted list" aria-label="Bulleted list" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('insertUnorderedList')} className="editor-tool">• List</button>
                  <button type="button" title="Numbered list" aria-label="Numbered list" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('insertOrderedList')} className="editor-tool">1. List</button>
                  <button type="button" title="Decrease indent" aria-label="Decrease indent" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('outdent')} className="editor-tool">⇤</button>
                  <button type="button" title="Increase indent" aria-label="Increase indent" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('indent')} className="editor-tool">⇥</button>
                </div>

                <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
                  <button type="button" title="Align left" aria-label="Align left" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('justifyLeft')} className="editor-tool">≡</button>
                  <button type="button" title="Align center" aria-label="Align center" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('justifyCenter')} className="editor-tool">☷</button>
                  <button type="button" title="Align right" aria-label="Align right" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('justifyRight')} className="editor-tool">≣</button>
                  <button type="button" title="Justify" aria-label="Justify" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('justifyFull')} className="editor-tool">▤</button>
                </div>

                <div className="flex flex-wrap items-center gap-1 border-r border-gray-300 pr-2">
                  <label title="Text color" className="editor-tool flex cursor-pointer items-center gap-1 text-xs">A<input aria-label="Text color" type="color" defaultValue="#111827" onMouseDown={rememberEditorSelection} onChange={(e) => runEditorCommand('foreColor', e.target.value)} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" /></label>
                  <label title="Highlight color" className="editor-tool flex cursor-pointer items-center gap-1 text-xs">Highlight<input aria-label="Highlight color" type="color" defaultValue="#fff59d" onMouseDown={rememberEditorSelection} onChange={(e) => runEditorCommand('hiliteColor', e.target.value)} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" /></label>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <button type="button" title="Insert link" aria-label="Insert link" onMouseDown={(e) => e.preventDefault()} onClick={() => { const url = window.prompt('Enter the link URL:'); if (url) runEditorCommand('createLink', url); }} className="editor-tool">Link</button>
                  <button type="button" title="Remove link" aria-label="Remove link" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('unlink')} className="editor-tool">Unlink</button>
                  <button type="button" title="Insert table" aria-label="Insert table" onMouseDown={(e) => e.preventDefault()} onClick={insertEditorTable} className="editor-tool">Table</button>
                  <button type="button" title="Insert horizontal line" aria-label="Insert horizontal line" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('insertHorizontalRule')} className="editor-tool">Line</button>
                  <button type="button" title="Insert image" aria-label="Insert image" disabled={uploadingInlineImage} onMouseDown={(e) => e.preventDefault()} onClick={() => inlineImageInputRef.current?.click()} className="editor-tool disabled:cursor-not-allowed disabled:opacity-50">{uploadingInlineImage ? 'Uploading…' : 'Image'}</button>
                  <input ref={inlineImageInputRef} type="file" accept="image/*" onChange={handleInlineImageUpload} className="hidden" />
                  <button type="button" title="Undo" aria-label="Undo" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('undo')} className="editor-tool">↶</button>
                  <button type="button" title="Redo" aria-label="Redo" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('redo')} className="editor-tool">↷</button>
                  <button type="button" title="Clear formatting" aria-label="Clear formatting" onMouseDown={(e) => e.preventDefault()} onClick={() => runEditorCommand('removeFormat')} className="editor-tool">Clear</button>
                </div>
              </div>

              <div
                id="a-content-editor"
                ref={editorRef}
                contentEditable
                role="textbox"
                aria-multiline="true"
                aria-label="Article content"
                data-placeholder="Write your article here. Select text to format it, or insert images and tables."
                suppressContentEditableWarning
                onInput={syncEditorContent}
                onKeyUp={rememberEditorSelection}
                onMouseUp={rememberEditorSelection}
                onFocus={rememberEditorSelection}
                onBlur={syncEditorContent}
                onPaste={handleEditorPaste}
                className="article-rich-editor min-h-[260px] max-h-[650px] overflow-y-auto px-4 py-3 text-sm text-gray-800 outline-none"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">You can format text, insert links, upload images into the article, and create tables.</p>
            {errors.content && <p className="error-text">{errors.content.message}</p>}
          </div>
          <style>{`
            .editor-tool { min-height: 30px; border: 1px solid transparent; border-radius: 6px; padding: 4px 7px; color: #374151; }
            .editor-tool:hover { border-color: #d1d5db; background: #fff; }
            .editor-tool:focus-visible, .editor-select:focus-visible { outline: 2px solid #6366f1; outline-offset: 1px; }
            .editor-select { max-width: 155px; min-height: 30px; border: 1px solid #e5e7eb; border-radius: 6px; background: #fff; padding: 4px 6px; color: #374151; font-size: 12px; }
            .article-rich-editor:empty::before { content: attr(data-placeholder); color: #9ca3af; pointer-events: none; }
            .article-rich-editor h1 { margin: .7em 0 .4em; font-size: 1.8em; font-weight: 700; }
            .article-rich-editor h2 { margin: .7em 0 .4em; font-size: 1.5em; font-weight: 700; }
            .article-rich-editor h3 { margin: .7em 0 .4em; font-size: 1.25em; font-weight: 700; }
            .article-rich-editor p { margin: .5em 0; }
            .article-rich-editor ul { list-style: disc; padding-left: 1.5rem; }
            .article-rich-editor ol { list-style: decimal; padding-left: 1.5rem; }
            .article-rich-editor blockquote { margin: .75em 0; border-left: 3px solid #d1d5db; padding-left: 1rem; color: #6b7280; }
            .article-rich-editor table { width: 100%; border-collapse: collapse; margin: 1em 0; }
            .article-rich-editor th, .article-rich-editor td { border: 1px solid #d1d5db; padding: 8px; }
            .article-rich-editor img { max-width: 100%; height: auto; }
            .article-rich-editor pre { overflow-x: auto; border-radius: 6px; background: #f3f4f6; padding: 12px; }
          `}</style>
          <div>
            <label htmlFor="a-date" className="label">Publication Date</label>
            <input id="a-date" type="date" className="input" {...register('published_at')} />
          </div>
          <div className="flex items-end pb-1">
            <Toggle checked={isPublished} onChange={setIsPublished} label="Published on website" />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              bucket="news-images"
              value={imageUrl}
              onChange={setImageUrl}
              label="Featured Image"
            />
          </div>
        </div>
        {serverError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting || uploadingInlineImage} className="btn-primary !py-2.5">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Create Article'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

