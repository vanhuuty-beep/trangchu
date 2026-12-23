import type { SaasLegalConfig } from '@/types/legal';

export function PricingVatNote({ legal }: { legal: SaasLegalConfig }) {
  const vatText = legal.vat_included
    ? `Giá hiển thị đã bao gồm VAT (${legal.ty_le_vat}%).`
    : 'Giá hiển thị chưa bao gồm VAT và các chi phí tích hợp bên thứ ba (tên miền riêng, SMS/ZNS nếu phát sinh).';

  return (
    <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-slate-500">
      {vatText} Vui lòng xem{' '}
      <a href="/chinh-sach/thanh-toan" className="underline hover:text-slate-800">
        Chính sách thanh toán
      </a>{' '}
      và{' '}
      <a href="/chinh-sach/hoan-huy-gia-han" className="underline hover:text-slate-800">
        Chính sách gia hạn/hoàn hủy
      </a>{' '}
      trước khi đăng ký.
    </p>
  );
}
