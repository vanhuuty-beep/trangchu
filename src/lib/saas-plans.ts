import { createClient } from '@supabase/supabase-js';
import { cacheLife } from 'next/cache';
import {
  FIXED_PLAN_ORDER,
  type BillingCycleMonths,
  type LockedSaasPlan,
  type SaasPlanRow,
} from '@/types/saas-plan';

const FALLBACK_PLANS: SaasPlanRow[] = [
  {
    id: 'fallback-trial',
    ma_goi: 'trial_30d',
    ten_goi: 'Dùng Thử 30 Ngày',
    mo_ta: 'Trải nghiệm toàn bộ tính năng',
    gia_1_thang: 0,
    gia_6_thang: 0,
    gia_12_thang: 0,
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 5,
    tinh_nang: [
      'Trải nghiệm toàn bộ tính năng',
      'Không cần thanh toán trước',
      'Hỗ trợ kỹ thuật qua Zalo',
    ],
    thu_tu: 1,
    trang_thai: 'hoat_dong',
    ngay_tao: '',
    cho_phep_ten_mien_rieng: false,
    gioi_han_ten_mien_rieng: 0,
  },
  {
    id: 'fallback-1m',
    ma_goi: 'pro_1m',
    ten_goi: 'Gói 1 Tháng',
    mo_ta: 'Phù hợp phòng khám bắt đầu',
    gia_1_thang: 150000,
    gia_6_thang: 900000,
    gia_12_thang: 1800000,
    so_chi_nhanh_toi_da: 1,
    so_nhan_vien_toi_da: 10,
    tinh_nang: [
      'Đầy đủ tính năng quản lý',
      'Không giới hạn hồ sơ thú cưng',
      'Hỗ trợ kỹ thuật ngay',
    ],
    thu_tu: 2,
    trang_thai: 'hoat_dong',
    ngay_tao: '',
    cho_phep_ten_mien_rieng: false,
    gioi_han_ten_mien_rieng: 0,
  },
  {
    id: 'fallback-6m',
    ma_goi: 'pro_6m',
    ten_goi: 'Gói 6 Tháng',
    mo_ta: 'Mua 6 tháng tặng ngay 1 tháng',
    gia_1_thang: 150000,
    gia_6_thang: 1000000,
    gia_12_thang: 2000000,
    so_chi_nhanh_toi_da: 3,
    so_nhan_vien_toi_da: 25,
    tinh_nang: [
      'Mua 6 tháng tặng ngay 1 tháng',
      'Đầy đủ tính năng quản lý',
      'Không giới hạn dung lượng',
    ],
    thu_tu: 3,
    trang_thai: 'hoat_dong',
    ngay_tao: '',
    cho_phep_ten_mien_rieng: true,
    gioi_han_ten_mien_rieng: 1,
  },
  {
    id: 'fallback-24m',
    ma_goi: 'pro_24m',
    ten_goi: 'Gói 2 Năm (24 Tháng)',
    mo_ta: 'Tiết kiệm chi phí tối đa',
    gia_1_thang: 150000,
    gia_6_thang: 1000000,
    gia_12_thang: 2000000,
    so_chi_nhanh_toi_da: 10,
    so_nhan_vien_toi_da: 100,
    tinh_nang: [
      'Tiết kiệm chi phí tối đa',
      'Cam kết giữ giá cố định',
      'Đầy đủ tính năng cao cấp',
    ],
    thu_tu: 4,
    trang_thai: 'hoat_dong',
    ngay_tao: '',
    cho_phep_ten_mien_rieng: true,
    gioi_han_ten_mien_rieng: 3,
  },
];

function normalizeFeatures(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object' && 'label' in item) {
        return String((item as { label?: unknown }).label ?? '').trim();
      }
      return '';
    })
    .filter((text): text is string => text.length > 0);
}

function mapDisplayPricing(row: SaasPlanRow): {
  gia_hien_thi: number;
  chu_ky_thang: BillingCycleMonths;
  nhan_chu_ky: string;
  badge: string | null;
  highlight: 'dashed' | 'primary' | 'normal';
} {
  switch (row.ma_goi) {
    case 'trial_30d':
      return {
        gia_hien_thi: 0,
        chu_ky_thang: 1,
        nhan_chu_ky: '/ 30 ngày',
        badge: 'Miễn phí',
        highlight: 'dashed',
      };
    case 'pro_1m':
      return {
        gia_hien_thi: Number(row.gia_1_thang) || 0,
        chu_ky_thang: 1,
        nhan_chu_ky: '/ tháng',
        badge: null,
        highlight: 'normal',
      };
    case 'pro_6m':
      return {
        gia_hien_thi: Number(row.gia_6_thang) || 0,
        chu_ky_thang: 6,
        nhan_chu_ky: '/ 6 tháng',
        badge: 'Tặng thêm 1 tháng',
        highlight: 'primary',
      };
    case 'pro_24m':
      return {
        gia_hien_thi: Number(row.gia_12_thang) || 0,
        chu_ky_thang: 24,
        nhan_chu_ky: '/ 2 năm',
        badge: null,
        highlight: 'normal',
      };
    default:
      return {
        gia_hien_thi: Number(row.gia_1_thang) || 0,
        chu_ky_thang: 1,
        nhan_chu_ky: '/ tháng',
        badge: null,
        highlight: 'normal',
      };
  }
}

export function lockAndSortSaasPlans(rows: SaasPlanRow[]): LockedSaasPlan[] {
  const byCode = new Map<string, SaasPlanRow>();
  for (const row of rows) {
    if (!row?.ma_goi) continue;
    const existing = byCode.get(row.ma_goi);
    if (!existing) {
      byCode.set(row.ma_goi, row);
      continue;
    }
    const existingTime = existing.ngay_tao ? Date.parse(existing.ngay_tao) : 0;
    const currentTime = row.ngay_tao ? Date.parse(row.ngay_tao) : 0;
    if (currentTime > existingTime) {
      byCode.set(row.ma_goi, row);
    }
  }

  const sorted = Array.from(byCode.values()).sort((a, b) => {
    const rankA = FIXED_PLAN_ORDER[a.ma_goi] ?? 1000 + (a.thu_tu ?? 999);
    const rankB = FIXED_PLAN_ORDER[b.ma_goi] ?? 1000 + (b.thu_tu ?? 999);
    if (rankA !== rankB) return rankA - rankB;
    if (a.thu_tu !== b.thu_tu) return a.thu_tu - b.thu_tu;
    return a.ma_goi.localeCompare(b.ma_goi);
  });

  return sorted.map((row, idx) => {
    const pricing = mapDisplayPricing(row);
    const features = normalizeFeatures(row.tinh_nang);
    return {
      ...row,
      tinh_nang: features,
      fixed_rank: FIXED_PLAN_ORDER[row.ma_goi] ?? idx + 1,
      ...pricing,
    };
  });
}

export async function getLockedSaasPlans(): Promise<LockedSaasPlan[]> {
  'use cache';
  cacheLife('saasConfig');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return lockAndSortSaasPlans(FALLBACK_PLANS);
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase
      .from('goi_dich_vu_saas')
      .select(
        'id, ma_goi, ten_goi, mo_ta, gia_1_thang, gia_6_thang, gia_12_thang, so_chi_nhanh_toi_da, so_nhan_vien_toi_da, tinh_nang, thu_tu, trang_thai, ngay_tao, cho_phep_ten_mien_rieng, gioi_han_ten_mien_rieng'
      )
      .eq('trang_thai', 'hoat_dong')
      .order('thu_tu', { ascending: true });

    if (error || !data || data.length === 0) {
      return lockAndSortSaasPlans(FALLBACK_PLANS);
    }

    return lockAndSortSaasPlans(data as SaasPlanRow[]);
  } catch {
    return lockAndSortSaasPlans(FALLBACK_PLANS);
  }
}
