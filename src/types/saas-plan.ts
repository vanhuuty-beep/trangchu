export type SaasPlanCode = 'trial' | 'basic' | 'pro' | 'enterprise' | (string & {});

export type SaasPlanHighlight = 'primary' | 'dashed' | null;

export interface SaasPlanFeatureItem {
  label: string;
  enabled?: boolean;
}

export type SaasPlanFeatures = Array<string | SaasPlanFeatureItem>;

export interface SaasPlan {
  id?: string;
  ma_goi: SaasPlanCode;
  ten_goi: string;
  mo_ta?: string | null;
  gia_hien_thi: number;
  gia_1_thang: number;
  gia_6_thang: number;
  gia_12_thang: number;
  nhan_chu_ky: string;
  so_chi_nhanh_toi_da: number;
  so_nhan_vien_toi_da: number;
  tinh_nang?: SaasPlanFeatures | unknown;
  thu_tu: number;
  trang_thai?: 'hoat_dong' | 'tam_an' | (string & {});
  cho_phep_ten_mien_rieng?: boolean;
  gioi_han_ten_mien_rieng?: number;
  highlight?: SaasPlanHighlight;
  badge?: string | null;
}

export type SaasPlanRow = SaasPlan;
