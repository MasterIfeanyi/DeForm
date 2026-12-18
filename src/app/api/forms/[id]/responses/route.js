import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import prisma from '@/lib/prisma'

export async function GET(_request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const form = await prisma.form.findFirst({
    where: { id, userId: session.user.id },
    select: {
      id: true,
      title: true,
      submissionCount: true,
      fields: { orderBy: { position: 'asc' }, select: { id: true, label: true, type: true } },
      submissions: {
        orderBy: { createdAt: 'desc' },
        take: 500,
        select: { id: true, data: true, createdAt: true },
      },
    },
  })

  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  return NextResponse.json({ ...form, showingLatest: form.submissions.length < form.submissionCount })
}
