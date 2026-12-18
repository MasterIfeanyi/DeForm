import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(_request, { params }) {
  const { slug } = await params
  const form = await prisma.form.findFirst({
    where: { slug, published: true, acceptingSubmissions: true },
    select: {
      id: true,
      title: true,
      description: true,
      thankYouMessage: true,
      fields: {
        orderBy: { position: 'asc' },
        select: { id: true, type: true, label: true, placeholder: true, helpText: true, required: true, options: true },
      },
    },
  })

  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  return NextResponse.json(form)
}

export async function POST(request, { params }) {
  const { slug } = await params
  const form = await prisma.form.findFirst({
    where: { slug, published: true, acceptingSubmissions: true },
    select: {
      id: true,
      fields: { select: { id: true, type: true, required: true, options: true } },
    },
  })
  if (!form) return NextResponse.json({ error: 'Form not found or submissions are closed.' }, { status: 404 })

  const body = await request.json().catch(() => null)
  const values = body?.values
  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 })
  }

  const errors = {}
  for (const field of form.fields) {
    const value = values[field.id]
    const isEmpty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)
    if (field.required && isEmpty) errors[field.id] = 'This field is required.'
    if (!isEmpty && typeof value !== 'string' && !Array.isArray(value)) {
      errors[field.id] = 'Enter a valid response.'
    }
    if (typeof value === 'string' && value.length > 10_000) {
      errors[field.id] = 'Response is too long.'
    }
    if (Array.isArray(value) && (value.length > 100 || value.some((item) => typeof item !== 'string'))) {
      errors[field.id] = 'Choose a valid response.'
    }
    if (!isEmpty && field.type === 'EMAIL' && (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      errors[field.id] = 'Enter a valid email address.'
    }
    if (!isEmpty && field.type === 'PHONE' && (typeof value !== 'string' || !/^[\d\s+().-]{7,30}$/.test(value))) {
      errors[field.id] = 'Enter a valid phone number.'
    }
    if (!isEmpty && field.type === 'NUMBER' && (typeof value !== 'string' || !Number.isFinite(Number(value)))) {
      errors[field.id] = 'Enter a valid number.'
    }
    if (!isEmpty && field.type === 'URL') {
      try { new URL(value) } catch { errors[field.id] = 'Enter a valid URL.' }
    }
    if (!isEmpty && Array.isArray(field.options)) {
      const allowed = new Set(field.options)
      const submitted = Array.isArray(value) ? value : [value]
      if (submitted.some((item) => typeof item !== 'string' || !allowed.has(item))) errors[field.id] = 'Choose a valid option.'
    }
  }
  if (Object.keys(errors).length) return NextResponse.json({ error: 'Please check the highlighted fields.', errors }, { status: 400 })

  const allowedFieldIds = new Set(form.fields.map((field) => field.id))
  const data = Object.fromEntries(Object.entries(values).filter(([fieldId]) => allowedFieldIds.has(fieldId)))
  await prisma.$transaction([
    prisma.submission.create({ data: { formId: form.id, data } }),
    prisma.form.update({ where: { id: form.id }, data: { submissionCount: { increment: 1 } } }),
  ])

  return NextResponse.json({ success: true }, { status: 201 })
}
