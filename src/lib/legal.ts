import { createClient } from '@supabase/supabase-js';
import { cacheLife } from 'next/cache';
import type { SaasLegalConfig } from '@/types/legal';

const FALLBACK_LEGAL: SaasLegalConfig = {
  id: 1,
  ten_don_vi: 'Đơn vị vận hành VetCare Pro',
  loai_hinh: 'ho_kinh_doanh',
  ma_so_thue: 'Đang cập nhật',
  so_giay_chung_nhan: null,
  ngay_cap: null,
  noi_cap: null,
  dia_chi_tru_so: 'Đà Nẵng, Việt Nam',
  hotline: '0905776737',
  email_ho_tro: 'support@vetcare.vn',
  nguoi_dai_dien: null,
  vat_included: false,
  ty_le_vat: 0,
  gov_badge_url: null,
  gov_verify_url: null,
  updated_at: '2026-12-23T00:00:00.000Z',
};

export async function getSaasLegalConfig(): Promise<SaasLegalConfig> {
  'use cache';
  cacheLife('saasConfig');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return FALLBACK_LEGAL;

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase
      .from('cau_hinh_phap_ly_saas')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return FALLBACK_LEGAL;
    return data as SaasLegalConfig;
  } catch {
    return FALLBACK_LEGAL;
  }
}
