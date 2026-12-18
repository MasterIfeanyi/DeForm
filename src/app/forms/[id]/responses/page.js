'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

function exportResponses(form) {
  const fields = form.fields ?? [];
  const rows = [
    ['Submitted at', ...fields.map((field) => field.label)],
    ...form.submissions.map((submission) => [
      new Date(submission.createdAt).toISOString(),
      ...fields.map((field) => {
        const value = submission.data?.[field.id];
        return Array.isArray(value) ? value.join(', ') : value ?? '';
      }),
    ]),
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${form.title || 'form'}-responses.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function FormResponsesPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: form, isLoading, isError } = useQuery({
    queryKey: ['form-responses', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await fetch(`/api/forms/${id}/responses`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load responses.');
      return data;
    },
  });

  if (isLoading) return <main className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading responses…</main>;
  if (isError || !form) return <main className="flex min-h-screen flex-col items-center justify-center gap-4 text-slate-600"><p>Responses could not be loaded.</p><button onClick={() => router.push('/dashboard')} className="text-blue-700 underline">Back to dashboard</button></main>;

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href={`/forms/${id}`} className="text-sm text-muted-foreground hover:text-foreground">← Back to form</Link>
        <header className="my-6 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-2xl font-semibold">Responses</h1><p className="mt-1 text-sm text-muted-foreground">{form.title} · {form.submissionCount} responses{form.showingLatest ? ' (showing the latest 500)' : ''}</p></div>
          <button type="button" onClick={() => exportResponses(form)} disabled={!form.submissions.length} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">Export CSV</button>
        </header>
        {!form.submissions.length ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">There are no responses yet. Share the published form link to start collecting responses.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead><tr className="border-b border-border"><th className="whitespace-nowrap px-4 py-3 font-medium">Submitted</th>{form.fields.map((field) => <th key={field.id} className="min-w-40 px-4 py-3 font-medium">{field.label}</th>)}</tr></thead>
              <tbody>{form.submissions.map((submission) => <tr key={submission.id} className="border-b border-border last:border-0"><td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{new Date(submission.createdAt).toLocaleString()}</td>{form.fields.map((field) => { const value = submission.data?.[field.id]; return <td key={field.id} className="max-w-80 px-4 py-3">{Array.isArray(value) ? value.join(', ') : value ?? '—'}</td>; })}</tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
