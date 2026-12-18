'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import Icon from '@/icons/Icon';

export default function FormCard({ form }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState('');
  const menuRef = useRef(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const removeForm = async () => {
    if (!window.confirm(`Delete “${form.title}”? This also deletes its responses.`)) return;
    try {
      const response = await fetch(`/api/forms/${form.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete this form.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['forms'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] }),
      ]);
    } catch {
      setMessage('Could not delete this form. Please try again.');
    }
  };

  const copyShareLink = async () => {
    if (!form.published || !form.slug) {
      setMessage('Publish this form before sharing it.');
      return;
    }
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`);
      setMessage('Public link copied.');
    } catch {
      setMessage(`${window.location.origin}/f/${form.slug}`);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4 transition hover:bg-muted">
      <div className="min-w-0 flex-1">
        <Link href={`/forms/${form.id}`} className="group">
          <p className="truncate font-medium group-hover:text-primary">{form.title}</p>
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">{form.published ? 'Published' : 'Draft'}</p>
        {message && <p role="status" className="mt-1 text-xs text-blue-700">{message}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Link href={`/forms/${form.id}/responses`} className="text-sm text-muted-foreground hover:text-foreground">{form.responseCount ?? 0} responses</Link>
        <div className="relative" ref={menuRef}>
          <button type="button" aria-label={`Actions for ${form.title}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
            <Icon name="moreVertical" className="h-4 w-4" />
          </button>
          {menuOpen && <div className="absolute right-0 z-10 mt-1 w-44 rounded-xl border border-border bg-card py-1 shadow-md">
            <button type="button" onClick={() => router.push(`/builder/${form.id}`)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"><Icon name="edit" className="h-4 w-4" />Edit</button>
            <button type="button" onClick={copyShareLink} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"><Icon name="share" className="h-4 w-4" />Copy public link</button>
            <button type="button" onClick={removeForm} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-muted"><Icon name="trash" className="h-4 w-4" />Delete form</button>
          </div>}
        </div>
      </div>
    </div>
  );
}
