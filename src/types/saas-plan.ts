export type PlanCode = 'trial_30d' | 'pro_1m' | 'pro_6m' | 'pro_24m';

export type BillingCycleMonths = 1 | 6 | 12 | 24;

export interface SaasPlanRow {
  id: string;
  ma_goi: string;
  ten_goi: string;
  mo_ta: string | null;
  gia_1_thang: number;
  gia_6_thang: number;
  gia_12_thang: number;
  so_chi_nhanh_toi_da: number;
  so_nhan_vien_toi_da: number;
  tinh_nang: string[] | Record<string, unknown>[];
  thu_tu: number;
  trang_thai: string;
  ngay_tao: string;
  cho_phep_ten_mien_rieng: boolean;
  gioi_han_ten_mien_rieng: number;
}

export interface LockedSaasPlan extends SaasPlanRow {
  /** Khóa hiển thị cố định trên landing page & modal đăng ký */
  fixed_rank: number;
  /** Giá đại diện theo chu kỳ hiển thị (tránh lệch khi đổi thứ tự DB) */
  gia_hien_thi: number;
  chu_ky_thang: BillingCycleMonths;
  nhan_chu_ky: string;
  badge: string | null;
  highlight: 'dashed' | 'primary' | 'normal';
}

/**
 * Thứ tự khóa cứng theo mã gói chuẩn.
 * Bất kỳ gói nào chưa có trong map sẽ đẩy xuống sau theo `thu_tu` rồi `ma_goi`.
 */
export const FIXED_PLAN_ORDER: Record<string, number> = {
  trial_30d: 1,
  pro_1m: 2,
  pro_6m: 3,
  pro_24m: 4,
};
