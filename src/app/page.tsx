import { Suspense } from 'react';
import { getSaasLegalConfig } from '@/lib/legal';
import { getLockedSaasPlans, type SaasPlan } from '@/lib/saas-plans';
import { BrandLogo } from '@/components/BrandLogo';
import { PricingVatNote } from '@/components/PricingVatNote';
import { LegalFooter } from '@/components/LegalFooter';

const SOLUTIONS = [
  {
    title: 'Lâm Sàng Xuất Sắc',
    desc: 'Số hóa toàn bộ hồ sơ y tế, hình ảnh xét nghiệm, X-quang và quản lý lịch sử điều trị thú cưng chính xác.',
    featured: false,
  },
  {
    title: 'Vận Hành Thông Minh',
    desc: 'Tự động hóa lịch hẹn, nhắc lịch tiêm vaccine qua Zalo/ZNS, quản lý dịch vụ spa và lưu trú nội trú theo thời gian thực.',
    featured: true,
  },
  {
    title: 'Quản Trị Tối Ưu',
    desc: 'Báo cáo doanh thu thời gian thực theo ca, kiểm soát công nợ, kho dược và tự động tính hoa hồng nhân viên.',
    featured: false,
  },
];

const FEATURE_GROUPS = [
  {
    heading: 'THU HÚT & GIỮ CHÂN',
    items: [
      'Đặt lịch & Check-in',
      'Nhắc lịch khám / tái chủng',
      'Hồ sơ khách hàng',
      'Lưu lịch sử tương tác',
      'CRM chăm sóc khách',
    ],
  },
  {
    heading: 'TĂNG DOANH THU',
    items: [
      'Bán hàng / POS',
      'Dịch vụ & gói thẻ liệu trình',
      'Quản lý lưu trú / nội trú',
      'Cổng tra cứu khách hàng',
      'Hóa đơn điện tử',
    ],
  },
  {
    heading: 'HIỆU QUẢ HOẠT ĐỘNG',
    items: [
      'Hồ sơ thú cưng',
      'Bệnh án điện tử EMR',
      'Siêu âm / Xét nghiệm / X-quang',
      'In nhãn & hóa đơn nhiệt 80mm',
      'AI hỗ trợ chẩn đoán',
    ],
  },
  {
    heading: 'QUYẾT ĐỊNH THÔNG MINH',
    items: [
      'Báo cáo doanh thu',
      'Dashboard điều hành',
      'KPI nhân viên',
      'Tự động tính hoa hồng',
      'Quản lý đa chi nhánh',
    ],
  },
];

const PLAN_FALLBACK_FEATURES: Record<string, string[]> = {
  trial_30d: [
    'Đầy đủ EMR, POS & in nhiệt 80mm',
    'Cổng tra cứu chủ nuôi chunuoi.vetcare.vn',
    'Hỗ trợ khởi tạo dữ liệu ban đầu',
  ],
  starter: [
    'Bệnh án điện tử, tiêm chủng & đơn thuốc',
    'Quản lý kho dược & công nợ cơ bản',
    'Hỗ trợ kỹ thuật qua Zalo/Hotline',
  ],
  pro: [
    'Nội trú, spa & nhắc lịch tự động',
    'Đối soát VietQR & báo cáo theo ca',
    'AI hỗ trợ chẩn đoán & hoa hồng nhân sự',
  ],
  enterprise: [
    'Phân quyền đa chi nhánh & KPI tổng',
    'Gateway siêu âm, X-quang & camera',
    'Ưu tiên kỹ thuật & đồng hành riêng',
  ],
};

function formatPriceVnd(value: unknown): string {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(value.replace(/[^\d.-]/g, ''))
        : Number.NaN;

  if (!Number.isFinite(numeric)) return '0';
  return Math.round(numeric).toLocaleString('vi-VN');
}

function extractPlanFeatures(plan: SaasPlan): string[] {
  const raw = plan.tinh_nang;
  if (Array.isArray(raw) && raw.length > 0) {
    const parsed = raw
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object' && 'label' in item) {
          return String((item as { label?: unknown }).label ?? '').trim();
        }
        return '';
      })
      .filter((text): text is string => text.length > 0);
    if (parsed.length > 0) return parsed.slice(0, 4);
  }
  return (
    PLAN_FALLBACK_FEATURES[plan.ma_goi] ?? [
      'Đầy đủ nghiệp vụ quản lý phòng khám',
      'Đồng bộ dữ liệu thời gian thực',
    ]
  ).slice(0, 4);
}

function resolvePlanVisual(plan: SaasPlan) {
  const isPro = plan.highlight === 'primary' || plan.ma_goi === 'pro';
  const isTrial = plan.highlight === 'dashed' || plan.ma_goi === 'trial_30d';
  const isEnterprise = plan.ma_goi === 'enterprise';

  if (isPro) {
    return {
      cardClass:
        'border-2 border-sky-500 bg-gradient-to-b from-sky-50/70 via-white to-white shadow-xl shadow-sky-900/10 ring-4 ring-sky-500/10 lg:-translate-y-2',
      badgeText: plan.badge || 'Khuyên dùng',
      badgeClass: 'bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-sm',
      priceClass: 'text-sky-600',
      ctaClass:
        'bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-md shadow-sky-600/25 hover:brightness-105',
      checkClass: 'bg-sky-100 text-sky-600',
    };
  }

  if (isTrial) {
    return {
      cardClass:
        'border-2 border-dashed border-emerald-400/90 bg-emerald-50/25 shadow-sm hover:border-emerald-500 hover:bg-white',
      badgeText: plan.badge || 'Miễn phí',
      badgeClass: 'bg-emerald-600 text-white',
      priceClass: 'text-emerald-600',
      ctaClass:
        'border border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-600 hover:text-white',
      checkClass: 'bg-emerald-100 text-emerald-700',
    };
  }

  if (isEnterprise) {
    return {
      cardClass:
        'border border-slate-300 bg-white shadow-sm hover:border-slate-400 hover:shadow-md',
      badgeText: plan.badge || 'Chuỗi & API',
      badgeClass: 'bg-slate-900 text-white',
      priceClass: 'text-slate-900',
      ctaClass: 'bg-slate-900 text-white hover:bg-slate-800',
      checkClass: 'bg-slate-100 text-slate-800',
    };
  }

  return {
    cardClass:
      'border border-slate-200 bg-white shadow-sm hover:border-sky-300 hover:shadow-md',
    badgeText: plan.badge || null,
    badgeClass: 'bg-sky-600 text-white',
    priceClass: 'text-sky-700',
    ctaClass: 'bg-slate-900 text-white hover:bg-sky-700',
    checkClass: 'bg-sky-50 text-sky-600',
  };
}

async function HomeContent() {
  const [legal, plans] = await Promise.all([
    getSaasLegalConfig(),
    getLockedSaasPlans(),
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Promo Bar */}
      <div className="bg-sky-600 px-4 py-1.5 text-center text-xs text-white">
        Trải nghiệm toàn bộ hệ sinh thái VetCare Pro hoàn toàn miễn phí trong 30 ngày!{' '}
        <a
          href="#bang-gia"
          className="ml-2 inline-block rounded-full bg-white px-2.5 py-0.5 font-semibold text-sky-700 hover:bg-sky-50"
        >
          Kích hoạt ngay
        </a>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <BrandLogo href="/" size="md" showTagline />

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#giai-phap" className="transition hover:text-sky-600">
              Giải pháp
            </a>
            <a href="#tinh-nang" className="transition hover:text-sky-600">
              Tính năng
            </a>
            <a href="#cong-chu-nuoi" className="transition hover:text-sky-600">
              Cổng Chủ Nuôi
            </a>
            <a href="#bang-gia" className="transition hover:text-sky-600">
              Bảng giá
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://chunuoi.vetcare.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 sm:inline-block"
            >
              Chủ nuôi
            </a>
            <a
              href="https://app.vetcare.vn/admin"
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Đăng nhập
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#050b18] px-4 py-16 text-white md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
              Dành riêng cho phòng khám &amp; chuỗi thú y
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
              Giải Pháp Quản Lý <span className="text-sky-400">Phòng Khám Thú Y</span> Toàn Diện
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 md:text-base">
              Nền tảng số hóa tối ưu quy trình lâm sàng: tự động hóa hồ sơ bệnh án EMR, kiểm soát kho dược, in phiếu nhiệt K80 và kết nối trực tiếp với chủ nuôi.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#bang-gia"
                className="rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-sky-400"
              >
                Dùng thử 30 ngày miễn phí
              </a>
              <a
                href="#bang-gia"
                className="rounded-lg border border-slate-700 bg-slate-900/60 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Xem bảng giá phần mềm
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs text-slate-400">app.vetcare.vn</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">Khám &amp; Điều Trị Lâm Sàng</p>
                  <p className="text-xs text-slate-400">Bệnh án điện tử, đơn thuốc, cận lâm sàng</p>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  Hoạt động
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">Bán Hàng POS &amp; VietQR</p>
                  <p className="text-xs text-slate-400">In nhiệt 80mm, tự động đối soát thanh toán</p>
                </div>
                <span className="rounded-full bg-sky-500/20 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                  Tự động
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Section */}
      <section id="giai-phap" className="px-4 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Hệ sinh thái thông minh
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              Giải pháp tối ưu cho mọi nghiệp vụ phòng khám
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-500">
              Xây dựng dựa trên quy trình thực tế giúp bác sĩ và chủ phòng khám tối ưu 100% thời gian vận hành.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SOLUTIONS.map((item) => (
              <div
                key={item.title}
                className={
                  item.featured
                    ? 'rounded-2xl bg-sky-600 p-6 text-white shadow-lg'
                    : 'rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm'
                }
              >
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p
                  className={
                    item.featured ? 'mt-2 text-sm text-sky-100' : 'mt-2 text-sm text-slate-600'
                  }
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pet Owner Portal Section */}
      <section id="cong-chu-nuoi" className="border-y border-slate-100 bg-slate-50 px-4 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold uppercase text-emerald-700">
              Dành riêng cho khách hàng
            </span>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 md:text-3xl">
              Cổng Tra Cứu Thông Tin Dành Cho Chủ Nuôi Thú Cưng
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Giúp khách hàng của phòng khám dễ dàng theo dõi sức khỏe thú cưng mọi lúc mọi nơi ngay trên điện thoại di động.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>✓ Tra cứu lịch sử khám bệnh &amp; phác đồ điều trị của thú cưng</li>
              <li>✓ Theo dõi lịch tiêm phòng vaccine và sổ sức khỏe điện tử</li>
              <li>✓ Đặt lịch hẹn khám bệnh trực tuyến nhanh chóng với phòng khám</li>
            </ul>
            <a
              href="https://chunuoi.vetcare.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Truy Cập Cổng Chủ Nuôi Ngay
            </a>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">
              QR
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">Đăng Nhập Số Điện Thoại</p>
            <p className="mt-1 max-w-xs text-xs text-slate-600">
              Chủ nuôi chỉ cần nhập số điện thoại để tra cứu toàn bộ thông tin thú cưng tại phòng khám.
            </p>
            <a
              href="https://chunuoi.vetcare.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Mở cổng chủ nuôi →
            </a>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="bang-gia"
        className="bg-gradient-to-b from-slate-50/80 via-white to-white px-4 py-16 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-sky-700">
              Linh hoạt &amp; minh bạch
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              Bảng giá dịch vụ phần mềm
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-500">
              Chọn gói phù hợp quy mô phòng khám, nâng cấp dễ dàng khi mở rộng chi nhánh.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Hỗ trợ tư vấn &amp; kỹ thuật nhanh qua Zalo:{' '}
              <strong className="font-semibold text-slate-950">{legal.hotline}</strong>
            </p>
          </div>

          <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => {
              const visual = resolvePlanVisual(plan);
              const features = extractPlanFeatures(plan);

              return (
                <div
                  key={plan.ma_goi}
                  data-plan-code={plan.ma_goi}
                  className={`relative flex flex-col rounded-3xl p-6 transition duration-200 ${visual.cardClass}`}
                >
                  {visual.badgeText && (
                    <span
                      className={`absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wide ${visual.badgeClass}`}
                    >
                      {visual.badgeText}
                    </span>
                  )}

                  <div className="pt-1 text-center">
                    <h3 className="text-sm font-bold tracking-tight text-slate-900">
                      {plan.ten_goi}
                    </h3>
                    <div className="mt-4 flex items-baseline justify-center gap-1">
                      <span
                        className={`text-3xl font-black tracking-tight ${visual.priceClass}`}
                      >
                        {formatPriceVnd(plan.gia_hien_thi)} đ
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {plan.nhan_chu_ky}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Tối đa {plan.so_chi_nhanh_toi_da} chi nhánh
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {plan.so_nhan_vien_toi_da} nhân sự
                      </span>
                    </div>
                  </div>

                  <div className="my-5 h-px bg-slate-200/70" />

                  <ul className="flex-1 space-y-2.5 text-xs leading-relaxed text-slate-600">
                    {features.map((feat, idx) => (
                      <li key={`${plan.ma_goi}-${idx}`} className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${visual.checkClass}`}
                        >
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={`https://app.vetcare.vn/dang-ky-phong-kham?plan=${encodeURIComponent(plan.ma_goi)}`}
                    className={`mt-6 block rounded-xl py-2.5 text-center text-xs font-bold tracking-wide transition ${visual.ctaClass}`}
                  >
                    {plan.ma_goi === 'trial_30d' ? 'Kích hoạt dùng thử' : 'Đăng ký ngay'}
                  </a>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-5 py-3.5 text-center">
            <PricingVatNote legal={legal} />
          </div>
        </div>
      </section>

      {/* Detailed Features Section */}
      <section id="tinh-nang" className="border-t border-slate-100 bg-slate-50 px-4 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Toàn diện &amp; chuyên sâu
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              Khám phá chi tiết các tính năng ưu việt
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_GROUPS.map((group) => (
              <div
                key={group.heading}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-800">
                  {group.heading}
                </h3>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Legal Footer */}
      <LegalFooter legal={legal} />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-500">
          Đang tải VetCare Pro...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
