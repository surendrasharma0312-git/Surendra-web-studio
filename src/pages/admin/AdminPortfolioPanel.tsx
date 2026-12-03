import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  adminDeleteProject,
  adminSaveProject,
  adminSeedInitialProjects,
} from '../../lib/firestoreService';
import type { PortfolioProject } from '../../types';

interface AdminPortfolioPanelProps {
  projects: PortfolioProject[];
  onRefresh: () => Promise<void>;
}

export function AdminPortfolioPanel({ projects, onRefresh }: AdminPortfolioPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Business Website');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedOverview, setDetailedOverview] = useState('');
  const [challenge, setChallenge] = useState('');
  const [solution, setSolution] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [liveUrlVerified, setLiveUrlVerified] = useState(false);
  const [featured, setFeatured] = useState(true);
  const [published, setPublished] = useState(true);
  const [displayOrder, setDisplayOrder] = useState('4');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadForEdit = (p: PortfolioProject) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setShortDescription(p.shortDescription);
    setDetailedOverview(p.detailedOverview || '');
    setChallenge(p.challenge || '');
    setSolution(p.solution || '');
    setDeliverablesText((p.deliverables || []).join('\n'));
    setImageUrl(p.imageUrl || '');
    setLiveUrl(p.liveUrl || '');
    setLiveUrlVerified(Boolean(p.liveUrlVerified));
    setFeatured(p.featured);
    setPublished(p.published);
    setDisplayOrder(String(p.displayOrder ?? 1));
    setFeedback(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategory('Business Website');
    setShortDescription('');
    setDetailedOverview('');
    setChallenge('');
    setSolution('');
    setDeliverablesText('');
    setImageUrl('');
    setLiveUrl('');
    setLiveUrlVerified(false);
    setFeatured(true);
    setPublished(true);
    setDisplayOrder(String(projects.length + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || shortDescription.trim().length < 10) {
      setFeedback('Title and short description (at least 10 characters) are required.');
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await adminSaveProject(
        {
          title,
          slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          category,
          shortDescription,
          detailedOverview,
          challenge,
          solution,
          deliverables: deliverablesText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          imageUrl,
          liveUrl,
          liveUrlVerified,
          featured,
          published,
          displayOrder: Number(displayOrder) || 1,
        },
        editingId || undefined
      );
      await onRefresh();
      setFeedback(editingId ? 'Project updated in Firestore.' : 'New project added to portfolio.');
      resetForm();
    } catch {
      setFeedback('Could not save project. Ensure slug uses lowercase letters, digits, and hyphens.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await adminSeedInitialProjects();
      await onRefresh();
      setFeedback('All 4 top studio projects and verified live links synced to Firestore.');
    } catch {
      setFeedback('Failed to sync initial projects.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">
            {editingId ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {feedback && <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">{feedback}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prj-title" className="block text-xs font-medium mb-1">
              Project Title *
            </label>
            <input
              id="prj-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            />
          </div>
          <div>
            <label htmlFor="prj-category" className="block text-xs font-medium mb-1">
              Category *
            </label>
            <input
              id="prj-category"
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prj-slug" className="block text-xs font-medium mb-1">
              URL Slug (lowercase-hyphens)
            </label>
            <input
              id="prj-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="my-project-name"
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono"
            />
          </div>
          <div>
            <label htmlFor="prj-order" className="block text-xs font-medium mb-1">
              Display Order
            </label>
            <input
              id="prj-order"
              type="number"
              min="0"
              max="1000"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prj-short" className="block text-xs font-medium mb-1">
            Short Description *
          </label>
          <textarea
            id="prj-short"
            rows={2}
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
        </div>

        <div>
          <label htmlFor="prj-overview" className="block text-xs font-medium mb-1">
            Detailed Case Study Overview
          </label>
          <textarea
            id="prj-overview"
            rows={3}
            value={detailedOverview}
            onChange={(e) => setDetailedOverview(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prj-challenge" className="block text-xs font-medium mb-1">
              Challenge (optional — only when real info exists)
            </label>
            <textarea
              id="prj-challenge"
              rows={2}
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
            />
          </div>
          <div>
            <label htmlFor="prj-solution" className="block text-xs font-medium mb-1">
              Solution (optional — only when real info exists)
            </label>
            <textarea
              id="prj-solution"
              rows={2}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prj-deliverables" className="block text-xs font-medium mb-1">
            Deliverables (one per line, max 10)
          </label>
          <textarea
            id="prj-deliverables"
            rows={2}
            value={deliverablesText}
            onChange={(e) => setDeliverablesText(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prj-image" className="block text-xs font-medium mb-1">
              Project Image / Screenshot URL
            </label>
            <input
              id="prj-image"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/src/assets/images/..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="prj-live" className="block text-xs font-medium mb-1">
              Verified Live Demo URL
            </label>
            <input
              id="prj-live"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Published publicly
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Featured on Homepage
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={liveUrlVerified}
              onChange={(e) => setLiveUrlVerified(e.target.checked)}
            />
            Live URL verified
          </label>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-[42px] px-5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium disabled:opacity-60"
        >
          {busy ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
        </button>
      </form>

      <div className="lg:col-span-5 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold">Firestore Projects ({projects.length})</h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeed()}
            className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
          >
            Sync 4 Top Projects
          </button>
        </div>

        {projects.length === 0 ? (
          <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
            No projects stored in Firestore yet. Click &quot;Sync 4 Top Projects&quot; to manage Sharma Ji Carpentry Works, Sainik Canteen Barharia, Vikash Sharma Production, and Rebel Test directly from here.
          </p>
        ) : (
          <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
            {projects.map((p) => (
              <li key={p.id} className="py-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{p.title}</p>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    {p.category} · {p.published ? 'Published' : 'Draft'}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => loadForEdit(p)}
                    className="text-[#6D28D9] dark:text-[#A78BFA] font-medium hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete project ${p.title}`}
                    onClick={async () => {
                      await adminDeleteProject(p.id);
                      await onRefresh();
                    }}
                    className="text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
