'use client';

import { useDraggable } from '@dnd-kit/core';
import { getAllFieldTypes } from '@/lib/builder/fieldRegistry';

function DraggableFieldType({ fieldType, onAdd }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `sidebar-${fieldType.id}`,
    data: { fieldTypeId: fieldType.id },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-700 shadow-sm transition hover:border-blue-400 ${isDragging ? 'opacity-40' : ''}`}
    >
      <button type="button" onClick={() => onAdd(fieldType.id)} className="min-w-0 flex-1 text-left font-medium hover:text-blue-700">
        <span className="block truncate">{fieldType.label}</span>
        <span className="block text-xs font-normal text-slate-400">{fieldType.category}</span>
      </button>
      <button type="button" {...attributes} {...listeners} aria-label={`Drag ${fieldType.label}`} className="cursor-grab touch-none rounded px-1 text-slate-400 hover:bg-slate-100">⠿</button>
    </div>
  );
}

export default function FieldsSidebar({ onAdd }) {
  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-slate-50 p-4 lg:w-60 lg:border-b-0 lg:border-r">
      <h2 className="mb-1 text-sm font-semibold text-slate-900">Add a field</h2>
      <p className="mb-4 text-xs text-slate-500">Drag onto the canvas or tap to add.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
        {getAllFieldTypes().map((fieldType) => (
          <DraggableFieldType key={fieldType.id} fieldType={fieldType} onAdd={onAdd} />
        ))}
      </div>
    </aside>
  );
}
