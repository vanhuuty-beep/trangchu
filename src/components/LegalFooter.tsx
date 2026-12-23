import Link from 'next/link';
import type { SaasLegalConfig } from '@/types/legal';
import { POLICY_LIST } from '@/data/policies';

function formatIssueDate(rawDate: string | null): string | null {
  if (!rawDate) return null;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate.trim());
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}/${month}/${year}`;
  }
  return rawDate.trim();
}

export function LegalFooter({ legal }: { legal: SaasLegalConfig }) {
  const formattedDate = formatIssueDate(legal.ngay_cap);

  return (
    <footer className="border-t border-slate-800 bg-[#050b18] text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="text-sm font-semibold text-white">Thông tin đơn vị vận hành</p>
          <p className="mt-2 text-sm font-medium text-sky-300">{legal.ten_don_vi}</p>
          <ul className="mt-2 space-y-1 text-xs text-slate-400">
            <li>MST: {legal.ma_so_thue}</li>
            {legal.so_giay_chung_nhan && (
              <li>
                GCN ĐK: {legal.so_giay_chung_nhan}
                {formattedDate ? ` — cấp ngày ${formattedDate}` : ''}
                {legal.noi_cap ? ` tại ${legal.noi_cap}` : ''}
              </li>
            )}
            <li>Địa chỉ: {legal.dia_chi_tru_so}</li>
            <li>Hotline: {legal.hotline}</li>
            <li>Email: {legal.email_ho_tro}</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Chính sách &amp; điều khoản</p>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            {POLICY_LIST.map((item) => (
              <li key={item.slug}>
                <Link href={`/chinh-sach/${item.slug}`} className="hover:text-sky-300">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Xác thực &amp; hỗ trợ</p>
            <p className="mt-2 text-xs text-slate-400">
              Tiếp nhận phản ánh, khiếu nại và hỗ trợ kỹ thuật qua hotline hoặc email ở cột bên trái.
            </p>
          </div>

          {legal.gov_badge_url && (
            <div className="mt-4">
              {legal.gov_verify_url ? (
                <a
                  href={legal.gov_verify_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block"
                >
                  <img
                    src={legal.gov_badge_url}
                    alt="Xác nhận thông tin thương mại điện tử"
                    className="h-11 w-auto object-contain"
                  />
                </a>
              ) : (
                <img
                  src={legal.gov_badge_url}
                  alt="Xác nhận thông tin thương mại điện tử"
                  className="h-11 w-auto object-contain"
                />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-900 px-4 py-4 text-center text-xs text-slate-500">
        © 2026 {legal.ten_don_vi} — VetCare Pro.
      </div>
    </footer>
  );
}
