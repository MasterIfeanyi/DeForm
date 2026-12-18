'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import CanvasField from './canvas/CanvasField';

export default function FormCanvas({ builderState, title, setTitle, description, setDescription }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'form-canvas' });

  return (
    <main className="min-h-[60vh] min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        <input value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Form title" placeholder="Untitled form" className="mb-2 w-full border-0 bg-transparent text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-400" />
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} aria-label="Form description" placeholder="Add a description (optional)" rows={2} className="mb-6 w-full resize-none border-0 bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400" />

        <div ref={setNodeRef} className={`min-h-80 rounded-xl border-2 border-dashed p-3 transition sm:p-5 ${isOver ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-100/70'}`}>
          {builderState.fields.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center text-slate-500">
              <span className="mb-3 text-4xl" aria-hidden="true">＋</span>
              <p className="font-medium">Your form starts here</p>
              <p className="mt-1 text-sm">Choose a field or drag one onto this canvas.</p>
            </div>
          ) : (
            <SortableContext items={builderState.fieldIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {builderState.fields.map((field) => (
                  <CanvasField
                    key={field.id}
                    field={field}
                    isSelected={builderState.selectedFieldId === field.id}
                    onSelect={() => builderState.selectField(field.id)}
                    onRemove={() => builderState.removeField(field.id)}
                    onDuplicate={() => builderState.duplicateField(field.id)}
                    onUpdate={(updates) => builderState.updateField(field.id, updates)}
                  />
                ))}
              </div>
            </SortableContext>
          )}
        </div>
        <p className="mt-3 text-right text-xs text-slate-400">{builderState.fields.length} {builderState.fields.length === 1 ? 'field' : 'fields'}</p>
      </div>
    </main>
  );
}
