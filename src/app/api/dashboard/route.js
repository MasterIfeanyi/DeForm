import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const forms = await prisma.form.findMany({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const responses = forms.length
    ? await prisma.submission.count({ where: { formId: { in: forms.map((form) => form.id) } } })
    : 0;

  return NextResponse.json({ forms: { total: forms.length }, responses: { total: responses } });
}
