import { unstable_noStore as noStore } from 'next/cache';
import { createClient } from '@supabase/supabase-js';

export const FIXED_PLAN_ORDER = [
  'trial',
  'basic',
  'pro',
  'enterprise',
] as const;

export interface SaasPlan {
  ma_goi: string;
  ten_goi: string;
  gia_hien_thi: number;
  gia_1_thang: number;
  gia_6_thang: number;
  gia_12_thang: number;
  nhan_chu_ky: string;
  so_chi_nhanh_toi_da: number;
  so_nhan_vien_toi_da: number;
  thu_tu: number;
  highlight?: 'primary' | 'dashed' | null;
  badge?: string | null;
  tinh_nang?: unknown;
}

export const DEFAULT_SAAS_PLANS: SaasPlan[] = [
  {
    ma_goi: 'trial',
    ten_goi: 'Gói Dùng Thử (Trial)',
    gia_hien_thi: 0,
    gia_1_thang: 0,
    gia_6_thang: 0,
    gia_12_thang: 0,
    nhan_chu_ky: '/ 30 ngày',
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 3,
    thu_tu: 0,
    highlight: 'dashed',
    badge: 'Miễn phí',
    tinh_nang: [
      'Đầy đủ EMR, POS & in nhiệt 80mm',
      'Cổng tra cứu chủ nuôi chunuoi.vetcare.vn',
      'Hỗ trợ khởi tạo dữ liệu ban đầu',
    ],
  },
  {
    ma_goi: 'basic',
    ten_goi: 'Gói Cơ Bản (Basic)',
    gia_hien_thi: 100000,
    gia_1_thang: 100000,
    gia_6_thang: 1590000,
    gia_12_thang: 2990000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 8,
    thu_tu: 1,
    highlight: null,
    badge: null,
    tinh_nang: [
      'Bệnh án điện tử, tiêm chủng & đơn thuốc',
      'Quản lý kho dược & công nợ cơ bản',
      'Hỗ trợ kỹ thuật qua Zalo/Hotline',
    ],
  },
  {
    ma_goi: 'pro',
    ten_goi: 'Gói Chuyên Nghiệp (Pro)',
    gia_hien_thi: 499000,
    gia_1_thang: 499000,
    gia_6_thang: 2690000,
    gia_12_thang: 4990000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 3,
    so_nhan_vien_toi_da: 25,
    thu_tu: 2,
    highlight: 'primary',
    badge: 'Khuyên dùng',
    tinh_nang: [
      'Nội trú, spa & nhắc lịch tự động',
      'Đối soát VietQR & báo cáo theo ca',
      'AI hỗ trợ chẩn đoán & hoa hồng nhân sự',
    ],
  },
  {
    ma_goi: 'enterprise',
    ten_goi: 'Gói Chuỗi Phòng Khám',
    gia_hien_thi: 999000,
    gia_1_thang: 999000,
    gia_6_thang: 5390000,
    gia_12_thang: 9990000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 99,
    so_nhan_vien_toi_da: 999,
    thu_tu: 3,
    highlight: null,
    badge: 'Chuỗi & API',
    tinh_nang: [
      'Phân quyền đa chi nhánh & KPI tổng',
      'Gateway siêu âm, X-quang & camera',
      'Ưu tiên kỹ thuật & đồng hành riêng',
    ],
  },
];

function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function parseNumeric(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string') {
    const cleaned = value.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return fallback;
    const normalized = /^\d{1,3}(\.\d{3})+$/.test(cleaned)
      ? cleaned.replace(/\./g, '')
      : cleaned.replace(/,/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function resolveHighlight(maGoi: string): SaasPlan['highlight'] {
  const code = maGoi.toLowerCase();
  if (code === 'pro' || code.includes('chuyen_nghiep')) return 'primary';
  if (code.includes('trial') || code.includes('dung_thu')) return 'dashed';
  return null;
}

function resolveBadge(maGoi: string): string | null {
  const code = maGoi.toLowerCase();
  if (code === 'pro' || code.includes('chuyen_nghiep')) return 'Khuyên dùng';
  if (code.includes('trial') || code.includes('dung_thu')) return 'Miễn phí';
  if (code.includes('enterprise') || code.includes('chuoi')) return 'Chuỗi & API';
  return null;
}

function normalizePlan(row: Record<string, unknown>): SaasPlan {
  const maGoi = String(row.ma_goi ?? '').trim();
  const gia1Thang = parseNumeric(row.gia_1_thang, 0);
  const gia6Thang = parseNumeric(row.gia_6_thang, 0);
  const gia12Thang = parseNumeric(row.gia_12_thang, 0);
  const isTrial = maGoi.toLowerCase().includes('trial');

  const fallbackPlan = DEFAULT_SAAS_PLANS.find((p) => p.ma_goi === maGoi);
  const giaHienThi = isTrial
    ? 0
    : gia1Thang > 0
      ? gia1Thang
      : (fallbackPlan?.gia_hien_thi ?? 0);

  return {
    ma_goi: maGoi,
    ten_goi: String(row.ten_goi ?? fallbackPlan?.ten_goi ?? '').trim(),
    gia_hien_thi: giaHienThi,
    gia_1_thang: gia1Thang,
    gia_6_thang: gia6Thang,
    gia_12_thang: gia12Thang,
    nhan_chu_ky: isTrial ? '/ 30 ngày' : '/ tháng',
    so_chi_nhanh_toi_da: Math.max(
      1,
      Math.round(parseNumeric(row.so_chi_nhanh_toi_da, fallbackPlan?.so_chi_nhanh_toi_da ?? 1))
    ),
    so_nhan_vien_toi_da: Math.max(
      1,
      Math.round(parseNumeric(row.so_nhan_vien_toi_da, fallbackPlan?.so_nhan_vien_toi_da ?? 5))
    ),
    thu_tu: Math.round(parseNumeric(row.thu_tu, fallbackPlan?.thu_tu ?? 99)),
    highlight: resolveHighlight(maGoi),
    badge: resolveBadge(maGoi),
    tinh_nang: row.tinh_nang ?? fallbackPlan?.tinh_nang,
  };
}

function planRank(plan: SaasPlan): number {
  const code = plan.ma_goi.toLowerCase();
  if (code.includes('trial')) return 0;
  if (code === 'basic' || code === 'starter') return 1;
  if (code === 'pro') return 2;
  if (code === 'enterprise') return 3;
  return plan.thu_tu;
}

function lockPlanOrder(rows: SaasPlan[]): SaasPlan[] {
  return [...rows].sort((a, b) => {
    const rankDiff = planRank(a) - planRank(b);
    if (rankDiff !== 0) return rankDiff;
    return a.thu_tu - b.thu_tu;
  });
}

export async function getLockedSaasPlans(): Promise<SaasPlan[]> {
  noStore();

  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_SAAS_PLANS;

  try {
    const { data, error } = await supabase
      .from('goi_dich_vu_saas')
      .select(
        'ma_goi, ten_goi, gia_1_thang, gia_6_thang, gia_12_thang, so_chi_nhanh_toi_da, so_nhan_vien_toi_da, tinh_nang, thu_tu, trang_thai'
      )
      .eq('trang_thai', 'hoat_dong')
      .order('thu_tu', { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      return DEFAULT_SAAS_PLANS;
    }

    const rows = (data as unknown[]).filter(
      (row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object'
    );

    const normalized = rows
      .map(normalizePlan)
      .filter((plan) => plan.ma_goi.length > 0);

    return normalized.length > 0 ? lockPlanOrder(normalized) : DEFAULT_SAAS_PLANS;
  } catch {
    return DEFAULT_SAAS_PLANS;
  }
}
