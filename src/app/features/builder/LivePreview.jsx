'use client';

function PreviewField({ field }) {
  const { config } = field;
  const shared = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700';
  let control;

  if (field.type === 'LONG_TEXT') {
    control = <textarea rows={3} disabled placeholder={config.placeholder} className={shared} />;
  } else if (field.type === 'SINGLE_SELECT') {
    control = <select disabled className={shared}><option>Select an option</option>{config.options?.map((option, index) => <option key={index}>{option}</option>)}</select>;
  } else if (['CHECKBOX', 'MULTIPLE_SELECT', 'RADIO'].includes(field.type)) {
    control = <div className="space-y-2">{config.options?.map((option, index) => <label key={index} className="flex items-center gap-2 text-sm text-slate-600"><input disabled type={field.type === 'RADIO' ? 'radio' : 'checkbox'} />{option}</label>)}</div>;
  } else {
    const type = { EMAIL: 'email', PHONE: 'tel', NUMBER: 'number', DATE: 'date' }[field.type] ?? 'text';
    control = <input disabled type={type} placeholder={config.placeholder} className={shared} />;
  }

  return (
    <div>
      <div className="mb-1 text-sm font-medium text-slate-800">{config.label || 'Untitled field'}{config.required && <span className="ml-1 text-rose-600">*</span>}</div>
      {config.helpText && <p className="mb-2 text-xs text-slate-500">{config.helpText}</p>}
      {control}
    </div>
  );
}

export default function LivePreview({ fields, title, description }) {
  return (
    <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 p-5 xl:block">
      <h2 className="text-sm font-semibold text-slate-900">Live preview</h2>
      <p className="mb-4 mt-1 text-xs text-slate-500">Preview of the published form.</p>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">{title || 'Untitled form'}</h3>
        {description && <p className="mb-5 mt-2 text-sm text-slate-600">{description}</p>}
        <div className="mt-5 space-y-5">
          {fields.length ? fields.map((field) => <PreviewField key={field.id} field={field} />) : <p className="text-sm text-slate-400">Add fields to see them here.</p>}
        </div>
        {fields.length > 0 && <button type="button" disabled className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Submit</button>}
      </div>
    </aside>
  );
}
