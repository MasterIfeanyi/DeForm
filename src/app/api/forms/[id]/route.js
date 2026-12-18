import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import prisma from '@/lib/prisma'

const FIELD_TYPES = new Set([
  'SHORT_TEXT', 'LONG_TEXT', 'EMAIL', 'PHONE', 'NUMBER', 'URL', 'DATE', 'TIME',
  'DATETIME', 'SINGLE_SELECT', 'MULTIPLE_SELECT', 'CHECKBOX', 'RADIO',
  'FILE_UPLOAD', 'RATING', 'MATRIX', 'SIGNATURE',
])

export async function GET(_request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const form = await prisma.form.findFirst({
    where: { id, userId: session.user.id },
    include: { fields: { orderBy: { position: 'asc' } } },
  })
  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 })

  return NextResponse.json({
    ...form,
    fields: form.fields.map((field) => ({
      id: field.id,
      type: field.type,
      config: {
        label: field.label,
        placeholder: field.placeholder ?? '',
        required: field.required,
        options: field.options ?? undefined,
        helpText: field.helpText ?? '',
      },
    })),
  })
}

export async function PATCH(request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const body = await request.json().catch(() => null)

  if (!body || !Array.isArray(body.fields) || body.fields.length > 100) {
    return NextResponse.json({ error: 'A form can contain up to 100 fields.' }, { status: 400 })
  }

  const fields = body.fields.map((field, position) => {
    const config = field?.config ?? {}
    if (!FIELD_TYPES.has(field?.type) || typeof config.label !== 'string') return null
    const options = Array.isArray(config.options)
      ? config.options.filter((option) => typeof option === 'string').slice(0, 100)
      : undefined
    return {
      type: field.type,
      label: config.label.slice(0, 200) || 'Untitled field',
      placeholder: typeof config.placeholder === 'string' ? config.placeholder.slice(0, 500) : null,
      helpText: typeof config.helpText === 'string' ? config.helpText.slice(0, 1000) : null,
      required: Boolean(config.required),
      options,
      position,
    }
  })

  if (fields.some((field) => field === null)) {
    return NextResponse.json({ error: 'One or more fields have an invalid type or label.' }, { status: 400 })
  }

  try {
    const updated = await prisma.form.update({
      where: { id, userId: session.user.id },
      data: {
        title: typeof body.title === 'string' ? body.title.trim().slice(0, 120) || 'Untitled form' : undefined,
        description: typeof body.description === 'string' ? body.description.trim().slice(0, 2000) || null : undefined,
        published: typeof body.published === 'boolean' ? body.published : undefined,
        status: typeof body.published === 'boolean' ? (body.published ? 'PUBLISHED' : 'DRAFT') : undefined,
        publishedAt: body.published === true ? new Date() : undefined,
        fields: {
          deleteMany: {},
          create: fields,
        },
      },
      select: { id: true, title: true, description: true, slug: true, published: true, updatedAt: true },
    })
    return NextResponse.json(updated)
  } catch (error) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Form not found' }, { status: 404 })
    throw error
  }
}

export async function DELETE(_request, { params }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const form = await prisma.form.findFirst({ where: { id, userId: session.user.id }, select: { id: true } })
  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  await prisma.form.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
