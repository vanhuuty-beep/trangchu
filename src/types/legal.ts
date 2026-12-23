export interface SaasLegalConfig {
  id: number;
  ten_don_vi: string;
  loai_hinh: 'ho_kinh_doanh' | 'cong_ty' | string;
  ma_so_thue: string;
  so_giay_chung_nhan: string | null;
  ngay_cap: string | null;
  noi_cap: string | null;
  dia_chi_tru_so: string;
  hotline: string;
  email_ho_tro: string;
  nguoi_dai_dien: string | null;
  vat_included: boolean;
  ty_le_vat: number;
  gov_badge_url: string | null;
  gov_verify_url: string | null;
  updated_at: string;
}
