import { Hammer } from 'lucide-react';
import PageHeader from '../components/PageHeader';

export default function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageHeader title={title} />
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <Hammer size={32} className="mb-3 text-amber-400" />
        <p className="font-semibold text-gray-900">En construcción</p>
        <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>
      </div>
    </div>
  );
}
