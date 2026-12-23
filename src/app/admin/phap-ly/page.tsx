import Link from 'next/link';
import { LegalConfigForm } from '@/components/LegalConfigForm';

export default function AdminLegalConfigPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Cấu hình pháp lý SaaS
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý thông tin pháp nhân, VAT và logo Bộ Công Thương hiển thị trên trang chủ.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            ← Về trang chủ
          </Link>
        </div>

        <LegalConfigForm />
      </div>
    </div>
  );
}
