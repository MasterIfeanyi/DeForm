'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import FormCard from '@/app/_components/FormCard';

export default function FormsPage() {
  const { data: forms = [], isLoading, isError } = useQuery({
    queryKey: ['forms'],
    queryFn: async () => {
      const response = await fetch('/api/forms');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load forms.');
      return data;
    },
  });

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">← Dashboard</Link>
        <header className="my-6 flex items-center justify-between gap-4">
          <div><h1 className="text-2xl font-semibold">My forms</h1><p className="mt-1 text-sm text-muted-foreground">Manage drafts, published forms, and their responses.</p></div>
          <Link href="/builder" className="shrink-0 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Create form</Link>
        </header>
        {isLoading ? <p className="text-sm text-muted-foreground">Loading forms…</p> : null}
        {isError ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Could not load your forms. Refresh the page and try again.</p> : null}
        {!isLoading && !isError && forms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <h2 className="font-medium">No forms yet</h2><p className="mt-1 text-sm text-muted-foreground">Create a form and share it to start collecting responses.</p>
            <Link href="/builder" className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Create your first form</Link>
          </div>
        ) : <div className="space-y-3">{forms.map((form) => <FormCard key={form.id} form={form} />)}</div>}
      </div>
    </main>
  );
}
