'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import BuilderLayout from './BuilderLayout';
import { useFormBuilder } from '@/hooks/useFormBuilder';

export default function BuilderScreen({ formId: initialFormId = null }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const builderState = useFormBuilder();
  const loadFields = builderState.loadFields;
  const [formId, setFormId] = useState(initialFormId);
  const [slug, setSlug] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(Boolean(initialFormId));
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (!initialFormId) return;
    let cancelled = false;

    const loadForm = async () => {
      try {
        const response = await fetch(`/api/forms/${initialFormId}`);
        if (!response.ok) throw new Error('Could not load this form.');
        const form = await response.json();
        if (cancelled) return;
        setTitle(form.title ?? '');
        setDescription(form.description ?? '');
        setSlug(form.slug ?? '');
        setIsPublished(Boolean(form.published));
        loadFields(form.fields ?? []);
      } catch (error) {
        if (!cancelled) setSaveMessage(error.message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadForm();
    return () => { cancelled = true; };
  }, [initialFormId, loadFields]);

  const saveForm = useCallback(async (publish = false) => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      let id = formId;
      if (!id) {
        const createResponse = await fetch('/api/forms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: title.trim() || 'Untitled form', description }),
        });
        const created = await createResponse.json();
        if (!createResponse.ok) throw new Error(created.error || 'Could not create the form.');
        id = created.id;
        setFormId(id);
        setSlug(created.slug);
        router.replace(`/builder/${id}`);
      }

      const response = await fetch(`/api/forms/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() || 'Untitled form', description, fields: builderState.fields, published: publish || isPublished }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save the form.');
      setSlug(result.slug ?? slug);
      setIsPublished(Boolean(result.published));
      builderState.markSaved();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['forms'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] }),
        queryClient.invalidateQueries({ queryKey: ['form', id] }),
      ]);
      setSaveMessage(result.published ? 'Published' : 'Saved');
    } catch (error) {
      setSaveMessage(error.message || 'Could not save the form.');
    } finally {
      setIsSaving(false);
    }
  }, [formId, title, description, builderState.fields, builderState.markSaved, router, isPublished, slug, queryClient]);

  const updateTitle = useCallback((value) => {
    setTitle(value);
    builderState.markDirty();
  }, [builderState.markDirty]);
  const updateDescription = useCallback((value) => {
    setDescription(value);
    builderState.markDirty();
  }, [builderState.markDirty]);

  if (isLoading) return <main className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading form…</main>;

  return (
    <BuilderLayout
      builderState={builderState}
      title={title}
      setTitle={updateTitle}
      description={description}
      setDescription={updateDescription}
      onSave={saveForm}
      slug={slug}
      isPublished={isPublished}
      isSaving={isSaving}
      saveMessage={saveMessage}
    />
  );
}
