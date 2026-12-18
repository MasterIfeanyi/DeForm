'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

function PublicField({ field, value, error, onChange }) {
  const options = Array.isArray(field.options) ? field.options : [];
  const label = <label htmlFor={field.id} className="mb-1.5 block text-sm font-medium text-slate-800">{field.label}{field.required && <span className="ml-1 text-rose-600">*</span>}</label>;
  let control;

  if (field.type === 'LONG_TEXT') {
    control = <textarea id={field.id} required={field.required} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder ?? ''} rows={4} className={inputClass} />;
  } else if (field.type === 'SINGLE_SELECT') {
    control = <select id={field.id} required={field.required} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className={inputClass}><option value="">Choose an option</option>{options.map((option, index) => <option key={index} value={option}>{option}</option>)}</select>;
  } else if (['CHECKBOX', 'MULTIPLE_SELECT', 'RADIO'].includes(field.type)) {
    const multiple = field.type !== 'RADIO';
    const selected = Array.isArray(value) ? value : [];
    control = <div className="space-y-2">{options.map((option, index) => <label key={index} className="flex items-center gap-2 text-sm text-slate-700"><input type={multiple ? 'checkbox' : 'radio'} name={field.id} checked={multiple ? selected.includes(option) : value === option} onChange={(event) => {
      if (!multiple) return onChange(event.target.checked ? option : '');
      onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option));
    }} />{option}</label>)}</div>;
  } else {
    const type = { EMAIL: 'email', PHONE: 'tel', NUMBER: 'number', URL: 'url', DATE: 'date', TIME: 'time', DATETIME: 'datetime-local' }[field.type] ?? 'text';
    control = <input id={field.id} type={type} required={field.required} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder ?? ''} className={inputClass} />;
  }

  return <div>{label}{field.helpText && <p className="mb-2 text-sm text-slate-500">{field.helpText}</p>}{control}{error && <p className="mt-1 text-sm text-rose-600">{error}</p>}</div>;
}

export default function PublicFormPage() {
  const { slug } = useParams();
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setForm(null);
    setValues({});
    setErrors({});
    setMessage('');
    setSubmitted(false);
    fetch(`/api/public/forms/${slug}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Form not found.');
        if (!cancelled) setForm(data);
      })
      .catch((error) => { if (!cancelled) setMessage(error.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  const submitForm = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch(`/api/public/forms/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values }),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors ?? {});
        throw new Error(result.error || 'Could not submit this form.');
      }
      setSubmitted(true);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="flex min-h-screen items-center justify-center text-slate-500">Loading form…</main>;
  if (!form) return <main className="flex min-h-screen items-center justify-center p-6 text-slate-600">{message || 'Form not found.'}</main>;
  if (submitted) return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><section className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm"><div className="mb-3 text-4xl" aria-hidden="true">✓</div><h1 className="text-2xl font-semibold text-slate-900">Thank you!</h1><p className="mt-2 text-slate-600">{form.thankYouMessage || 'Your response has been recorded.'}</p></section></main>;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:py-16">
      <form onSubmit={submitForm} className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <header className="border-b border-slate-100 pb-5">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{form.title}</h1>
          {form.description && <p className="mt-2 whitespace-pre-wrap text-slate-600">{form.description}</p>}
        </header>
        {form.fields.map((field) => <PublicField key={field.id} field={field} value={values[field.id]} error={errors[field.id]} onChange={(value) => { setValues((current) => ({ ...current, [field.id]: value })); setErrors((current) => ({ ...current, [field.id]: undefined })); }} />)}
        {message && <p role="alert" className="text-sm text-rose-600">{message}</p>}
        <button type="submit" disabled={submitting} className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{submitting ? 'Submitting…' : 'Submit'}</button>
        <p className="text-center text-xs text-slate-400">Powered by DeForm</p>
      </form>
    </main>
  );
}
