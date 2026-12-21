import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Tag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { getErrorMessage, formatDate, slugify } from '@/lib/utils';
import { NEWS_CATEGORIES } from '@/lib/constants';
import type { NewsArticle } from '@/lib/types';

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
      content: existing?.content ?? '',
      category: existing?.category ?? NEWS_CATEGORIES[0],
      published_at: existing?.published_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    },
  });

  const title = watch('title');

  const onSubmit = async (values: ArticleFormValues) => {
    setServerError(null);
    const slug = values.slug || slugify(values.title);
    const payload = {
      title: values.title,
      slug,
      excerpt: values.excerpt,
      content: values.content,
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
            <label htmlFor="a-content" className="label">Article Content *</label>
            <textarea
              id="a-content"
              rows={8}
              className="input resize-y"
              placeholder="Write the article content. Separate paragraphs with a blank line."
              {...register('content', { required: 'Content is required' })}
            />
            {errors.content && <p className="error-text">{errors.content.message}</p>}
          </div>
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
          <button type="submit" disabled={isSubmitting} className="btn-primary !py-2.5">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Create Article'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
