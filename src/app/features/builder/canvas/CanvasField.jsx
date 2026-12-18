'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FiCopy, FiMove, FiTrash2 } from 'react-icons/fi';

export default function CanvasField({ field, isSelected, onSelect, onRemove, onDuplicate, onUpdate }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.45 : 1 };
  const config = field.config;
  const hasOptions = ['SINGLE_SELECT', 'MULTIPLE_SELECT', 'CHECKBOX', 'RADIO'].includes(field.type);

  const updateOption = (index, value) => {
    const options = [...(config.options ?? [])];
    options[index] = value;
    onUpdate({ options });
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`rounded-xl border bg-white p-5 shadow-sm transition ${isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300'}`}
    >
      <div className="mb-4 flex items-center gap-3">
        <button type="button" {...attributes} {...listeners} aria-label="Move field" className="cursor-grab touch-none text-slate-400 hover:text-slate-700">
          <FiMove />
        </button>
        <span className="flex-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{field.type.replaceAll('_', ' ')}</span>
        <button type="button" onClick={(event) => { event.stopPropagation(); onDuplicate(); }} aria-label="Duplicate field" className="rounded p-2 text-slate-500 hover:bg-slate-100"><FiCopy /></button>
        <button type="button" onClick={(event) => { event.stopPropagation(); onRemove(); }} aria-label="Delete field" className="rounded p-2 text-rose-600 hover:bg-rose-50"><FiTrash2 /></button>
      </div>

      <label className="mb-1 block text-sm font-medium text-slate-800">Field label</label>
      <input
        value={config.label ?? ''}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => onUpdate({ label: event.target.value })}
        className="mb-4 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />

      {hasOptions ? (
        <div className="space-y-2">
          {(config.options ?? []).map((option, index) => (
            <div key={`${field.id}-option-${index}`} className="flex items-center gap-2">
              <input
                value={option}
                aria-label={`Option ${index + 1}`}
                onClick={(event) => event.stopPropagation()}
                onChange={(event) => updateOption(index, event.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              />
              {config.options.length > 2 && <button type="button" onClick={() => onUpdate({ options: config.options.filter((_, optionIndex) => optionIndex !== index) })} className="px-2 text-slate-500" aria-label="Remove option">×</button>}
            </div>
          ))}
          <button type="button" onClick={() => onUpdate({ options: [...(config.options ?? []), `Option ${(config.options?.length ?? 0) + 1}`] })} className="text-sm font-medium text-blue-700">+ Add option</button>
        </div>
      ) : !['DATE'].includes(field.type) && (
        <input disabled placeholder={config.placeholder ?? 'Answer preview'} type={field.type === 'EMAIL' ? 'email' : field.type === 'NUMBER' ? 'number' : 'text'} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
      )}

      {field.type !== 'DATE' && config.placeholder !== undefined && !hasOptions && (
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-slate-500">Placeholder</label>
          <input value={config.placeholder ?? ''} onClick={(event) => event.stopPropagation()} onChange={(event) => onUpdate({ placeholder: event.target.value })} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
        </div>
      )}

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-slate-500">Help text</label>
        <input value={config.helpText ?? ''} onClick={(event) => event.stopPropagation()} onChange={(event) => onUpdate({ helpText: event.target.value })} placeholder="Optional instructions for respondents" className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
      </div>

      <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={Boolean(config.required)} onClick={(event) => event.stopPropagation()} onChange={(event) => onUpdate({ required: event.target.checked })} />
        Required
      </label>
    </article>
  );
}
