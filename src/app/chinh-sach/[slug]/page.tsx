import Link from 'next/link';
import { notFound } from 'next/navigation';
import { POLICY_DOCS, POLICY_LIST, type PolicySlug } from '@/data/policies';
import { getSaasLegalConfig } from '@/lib/legal';
import { LegalFooter } from '@/components/LegalFooter';

export function generateStaticParams() {
  return POLICY_LIST.map((p) => ({ slug: p.slug }));
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = POLICY_DOCS[slug as PolicySlug];
  if (!doc) notFound();

  const legal = await getSaasLegalConfig();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-medium text-sky-700 hover:underline">
            ← Về trang chủ VetCare Pro
          </Link>
          <span className="text-xs text-slate-500">
            Đơn vị: {legal.ten_don_vi} (MST: {legal.ma_so_thue})
          </span>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
          <h1 className="text-2xl font-bold text-slate-900">{doc.title}</h1>
          <p className="mt-2 text-sm text-slate-600">{doc.summary}</p>

          <div className="mt-8 space-y-6">
            {doc.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-base font-semibold text-slate-900">{sec.heading}</h2>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {sec.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </article>
      </main>

      <LegalFooter legal={legal} />
    </div>
  );
}
