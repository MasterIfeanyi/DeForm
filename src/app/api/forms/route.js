import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import prisma from '@/lib/prisma'
import { nanoid } from 'nanoid'

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }


  const forms = await prisma.form.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      published: true,
      slug: true,
      submissionCount: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  const mapped = forms.map((form) => ({
    id: form.id,
    title: form.title,
    description: form.description,
    status: form.status,
    published: form.published,
    slug: form.slug,
    responseCount: form.submissionCount,
    createdAt: form.createdAt,
    updatedAt: form.updatedAt,
  }))

  return NextResponse.json(mapped)
}

export async function POST(request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Please sign in to create a form.' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 120) : ''
  const description = typeof body?.description === 'string' ? body.description.trim().slice(0, 2000) : ''
  const form = await prisma.form.create({
    data: {
      title: title || 'Untitled form',
      description: description || null,
      slug: nanoid(12),
      userId: session.user.id,
    },
    select: { id: true, title: true, description: true, slug: true },
  })

  return NextResponse.json(form, { status: 201 })
}
