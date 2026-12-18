'use client';

import { useCallback, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import FieldsSidebar from './FieldsSidebar';
import FormCanvas from './FormCanvas';
import LivePreview from './LivePreview';

export default function BuilderLayout({ builderState, title, setTitle, description, setDescription, onSave, isSaving, saveMessage, slug, isPublished }) {
  const [activeType, setActiveType] = useState(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = useCallback(({ active }) => {
    setActiveType(active.data.current?.fieldTypeId ?? null);
  }, []);

  const handleDragEnd = useCallback(({ active, over }) => {
    setActiveType(null);
    if (!over) return;

    const fieldTypeId = active.data.current?.fieldTypeId;
    if (fieldTypeId && (over.id === 'form-canvas' || builderState.fieldIds.includes(over.id))) {
      builderState.addField(fieldTypeId);
      return;
    }

    if (builderState.fieldIds.includes(active.id) && builderState.fieldIds.includes(over.id)) {
      builderState.reorderFields(active.id, over.id);
    }
  }, [builderState]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="min-w-0">
          <a href="/dashboard" className="text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-blue-700">DeForm</a>
          <p className="truncate text-sm font-medium">{title || 'Untitled form'}{builderState.isDirty ? <span className="ml-2 text-xs font-normal text-amber-600">Unsaved changes</span> : null}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {saveMessage && <span role="status" className="hidden text-xs text-slate-500 sm:inline">{saveMessage}</span>}
          {isPublished && slug && <a href={`/f/${slug}`} target="_blank" rel="noreferrer" className="hidden text-sm font-medium text-blue-700 hover:underline sm:inline">Open form ↗</a>}
          <button type="button" onClick={() => onSave(false)} disabled={isSaving} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60">
            {isSaving ? 'Saving…' : isPublished ? 'Save changes' : 'Save draft'}
          </button>
          <button type="button" onClick={() => onSave(true)} disabled={isSaving || builderState.fields.length === 0} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">
            {isSaving ? 'Saving…' : isPublished ? 'Update live form' : 'Publish'}
          </button>
        </div>
      </header>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveType(null)}>
        <div className="flex flex-1 flex-col lg:flex-row">
          <FieldsSidebar onAdd={builderState.addField} />
          <FormCanvas builderState={builderState} title={title} setTitle={setTitle} description={description} setDescription={setDescription} />
          <LivePreview fields={builderState.fields} title={title} description={description} />
        </div>
        <DragOverlay>
          {activeType && <div className="rounded-lg border border-blue-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-xl">{activeType.replaceAll('_', ' ')}</div>}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
