import { cacheLife } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import type { SaasLegalConfig } from '@/types/legal';

export const DEFAULT_SAAS_LEGAL_CONFIG: SaasLegalConfig = {
  id: 1,
  ten_don_vi: 'VetCare Pro',
  loai_hinh: 'Hộ kinh doanh',
  ma_so_thue: '',
  so_giay_chung_nhan: null,
  ngay_cap: null,
  noi_cap: null,
  dia_chi_tru_so: 'Đà Nẵng, Việt Nam',
  hotline: '0900 000 000',
  email_ho_tro: 'support@vetcare.vn',
  nguoi_dai_dien: null,
  vat_included: false,
  ty_le_vat: 0,
  gov_badge_url: null,
  gov_verify_url: null,
  updated_at: '1970-01-01T00:00:00.000Z',
};

function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function normalizeLegalRow(row: Record<string, unknown>): SaasLegalConfig {
  const rawRate = row.ty_le_vat;
  const numericRate =
    typeof rawRate === 'number'
      ? rawRate
      : typeof rawRate === 'string'
        ? Number(rawRate)
        : 0;

  return {
    id: 1,
    ten_don_vi: String(row.ten_don_vi ?? DEFAULT_SAAS_LEGAL_CONFIG.ten_don_vi),
    loai_hinh: String(row.loai_hinh ?? DEFAULT_SAAS_LEGAL_CONFIG.loai_hinh),
    ma_so_thue: String(row.ma_so_thue ?? ''),
    so_giay_chung_nhan:
      typeof row.so_giay_chung_nhan === 'string' ? row.so_giay_chung_nhan : null,
    ngay_cap: typeof row.ngay_cap === 'string' ? row.ngay_cap : null,
    noi_cap: typeof row.noi_cap === 'string' ? row.noi_cap : null,
    dia_chi_tru_so: String(
      row.dia_chi_tru_so ?? DEFAULT_SAAS_LEGAL_CONFIG.dia_chi_tru_so
    ),
    hotline: String(row.hotline ?? DEFAULT_SAAS_LEGAL_CONFIG.hotline),
    email_ho_tro: String(
      row.email_ho_tro ?? DEFAULT_SAAS_LEGAL_CONFIG.email_ho_tro
    ),
    nguoi_dai_dien:
      typeof row.nguoi_dai_dien === 'string' ? row.nguoi_dai_dien : null,
    vat_included: Boolean(row.vat_included),
    ty_le_vat: Number.isFinite(numericRate) ? numericRate : 0,
    gov_badge_url:
      typeof row.gov_badge_url === 'string' ? row.gov_badge_url : null,
    gov_verify_url:
      typeof row.gov_verify_url === 'string' ? row.gov_verify_url : null,
    updated_at:
      typeof row.updated_at === 'string' && row.updated_at.length > 0
        ? row.updated_at
        : DEFAULT_SAAS_LEGAL_CONFIG.updated_at,
  };
}

async function fetchSaasLegalConfigCached(): Promise<SaasLegalConfig> {
  'use cache';
  cacheLife('minutes');

  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_SAAS_LEGAL_CONFIG;

  try {
    const { data, error } = await supabase
      .from('cau_hinh_phap_ly_saas')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data || typeof data !== 'object') {
      return DEFAULT_SAAS_LEGAL_CONFIG;
    }

    return normalizeLegalRow(data as Record<string, unknown>);
  } catch {
    return DEFAULT_SAAS_LEGAL_CONFIG;
  }
}

export async function getSaasLegalConfig(): Promise<SaasLegalConfig> {
  try {
    return await fetchSaasLegalConfigCached();
  } catch {
    return DEFAULT_SAAS_LEGAL_CONFIG;
  }
}
