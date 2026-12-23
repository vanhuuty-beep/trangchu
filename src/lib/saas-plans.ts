import { cacheLife } from 'next/cache';
import { createClient } from '@supabase/supabase-js';

export const FIXED_PLAN_ORDER = [
  'trial_30d',
  'starter',
  'pro',
  'enterprise',
] as const;

export interface SaasPlan {
  ma_goi: string;
  ten_goi: string;
  gia_hien_thi: number;
  nhan_chu_ky: string;
  so_chi_nhanh_toi_da: number;
  so_nhan_vien_toi_da: number;
  highlight?: 'primary' | 'dashed' | null;
  badge?: string | null;
  tinh_nang?: unknown;
}

export const DEFAULT_SAAS_PLANS: SaasPlan[] = [
  {
    ma_goi: 'trial_30d',
    ten_goi: 'Dùng thử 30 ngày',
    gia_hien_thi: 0,
    nhan_chu_ky: '/ 30 ngày',
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 5,
    highlight: 'dashed',
    badge: 'Miễn phí',
    tinh_nang: [
      'Đầy đủ tính năng lâm sàng EMR',
      'Bán hàng POS & in nhiệt 80mm',
      'Cổng tra cứu chủ nuôi',
    ],
  },
  {
    ma_goi: 'starter',
    ten_goi: 'Cơ bản',
    gia_hien_thi: 299000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 10,
    highlight: null,
    badge: null,
    tinh_nang: [
      'Quản lý bệnh án & tiêm chủng',
      'Kho dược & công nợ cơ bản',
      'Hỗ trợ kỹ thuật tiêu chuẩn',
    ],
  },
  {
    ma_goi: 'pro',
    ten_goi: 'Chuyên nghiệp',
    gia_hien_thi: 599000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 3,
    so_nhan_vien_toi_da: 30,
    highlight: 'primary',
    badge: 'Phổ biến',
    tinh_nang: [
      'Nội trú, spa & nhắc lịch tự động',
      'Đối soát VietQR & hóa đơn điện tử',
      'AI hỗ trợ chẩn đoán lâm sàng',
    ],
  },
  {
    ma_goi: 'enterprise',
    ten_goi: 'Chuỗi phòng khám',
    gia_hien_thi: 1299000,
    nhan_chu_ky: '/ tháng',
    so_chi_nhanh_toi_da: 20,
    so_nhan_vien_toi_da: 200,
    highlight: null,
    badge: null,
    tinh_nang: [
      'Phân quyền đa chi nhánh & KPI',
      'Gateway xét nghiệm, X-quang & camera',
      'Đồng hành triển khai riêng',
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

function normalizePlan(row: Record<string, unknown>): SaasPlan {
  const rawPrice = row.gia_hien_thi;
  const numericPrice =
    typeof rawPrice === 'number'
      ? rawPrice
      : typeof rawPrice === 'string'
      ? Number(rawPrice.replace(/[^\d.-]/g, ''))
      : 0;

  return {
    ma_goi: String(row.ma_goi ?? ''),
    ten_goi: String(row.ten_goi ?? ''),
    gia_hien_thi: Number.isFinite(numericPrice) ? numericPrice : 0,
    nhan_chu_ky: String(row.nhan_chu_ky ?? '/ tháng'),
    so_chi_nhanh_toi_da: Number(row.so_chi_nhanh_toi_da ?? 1) || 1,
    so_nhan_vien_toi_da: Number(row.so_nhan_vien_toi_da ?? 5) || 5,
    highlight:
      row.highlight === 'primary' || row.highlight === 'dashed'
        ? row.highlight
        : null,
    badge: typeof row.badge === 'string' ? row.badge : null,
    tinh_nang: row.tinh_nang,
  };
}

function lockPlanOrder(rows: SaasPlan[]): SaasPlan[] {
  const byCode = new Map(rows.map((row) => [row.ma_goi, row]));
  const ordered: SaasPlan[] = [];

  for (const code of FIXED_PLAN_ORDER) {
    const found = byCode.get(code);
    if (found) {
      ordered.push(found);
      byCode.delete(code);
    }
  }

  for (const rest of byCode.values()) {
    ordered.push(rest);
  }

  return ordered.length > 0 ? ordered : DEFAULT_SAAS_PLANS;
}

async function fetchLockedSaasPlansCached(): Promise<SaasPlan[]> {
  'use cache';
  cacheLife('minutes');

  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_SAAS_PLANS;

  try {
    const { data, error } = await supabase
      .from('goi_dich_vu_saas')
      .select('*');

    if (error || !Array.isArray(data) || data.length === 0) {
      return DEFAULT_SAAS_PLANS;
    }

    const normalized = data
      .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
      .map(normalizePlan)
      .filter((plan) => plan.ma_goi.length > 0);

    return normalized.length > 0 ? lockPlanOrder(normalized) : DEFAULT_SAAS_PLANS;
  } catch {
    return DEFAULT_SAAS_PLANS;
  }
}

export async function getLockedSaasPlans(): Promise<SaasPlan[]> {
  try {
    return await fetchLockedSaasPlansCached();
  } catch {
    return DEFAULT_SAAS_PLANS;
  }
}
