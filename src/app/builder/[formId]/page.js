import BuilderScreen from '@/app/features/builder/BuilderScreen';

export default async function EditFormBuilderPage({ params }) {
  const { formId } = await params;
  return <BuilderScreen formId={formId} />;
}
