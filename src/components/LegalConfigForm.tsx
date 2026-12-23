'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createClient } from '@supabase/supabase-js';
import type { SaasLegalConfig } from '@/types/legal';

const DEFAULT_FORM: SaasLegalConfig = {
  id: 1,
  ten_don_vi: '',
  loai_hinh: 'ho_kinh_doanh',
  ma_so_thue: '',
  so_giay_chung_nhan: '',
  ngay_cap: '',
  noi_cap: '',
  dia_chi_tru_so: '',
  hotline: '',
  email_ho_tro: '',
  nguoi_dai_dien: '',
  vat_included: false,
  ty_le_vat: 0,
  gov_badge_url: '',
  gov_verify_url: '',
  updated_at: '',
};

function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey);
}

export function LegalConfigForm() {
  const [form, setForm] = useState<SaasLegalConfig>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const supabase = getBrowserSupabase();
      if (!supabase) {
        if (active) {
          setMessage({
            type: 'err',
            text: 'Thiếu biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY.',
          });
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('cau_hinh_phap_ly_saas')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setMessage({ type: 'err', text: `Không tải được dữ liệu: ${error.message}` });
      } else if (data) {
        setForm({
          ...DEFAULT_FORM,
          ...data,
          so_giay_chung_nhan: data.so_giay_chung_nhan ?? '',
          ngay_cap: data.ngay_cap ? String(data.ngay_cap).slice(0, 10) : '',
          noi_cap: data.noi_cap ?? '',
          nguoi_dai_dien: data.nguoi_dai_dien ?? '',
          gov_badge_url: data.gov_badge_url ?? '',
          gov_verify_url: data.gov_verify_url ?? '',
          ty_le_vat: Number(data.ty_le_vat ?? 0),
        });
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof SaasLegalConfig>(key: K, value: SaasLegalConfig[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const supabase = getBrowserSupabase();
    if (!supabase) {
      setMessage({ type: 'err', text: 'Chưa cấu hình kết nối Supabase.' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        id: 1,
        ten_don_vi: form.ten_don_vi.trim(),
        loai_hinh: form.loai_hinh,
        ma_so_thue: form.ma_so_thue.trim(),
        so_giay_chung_nhan: form.so_giay_chung_nhan?.trim() || null,
        ngay_cap: form.ngay_cap?.trim() || null,
        noi_cap: form.noi_cap?.trim() || null,
        dia_chi_tru_so: form.dia_chi_tru_so.trim(),
        hotline: form.hotline.trim(),
        email_ho_tro: form.email_ho_tro.trim(),
        nguoi_dai_dien: form.nguoi_dai_dien?.trim() || null,
        vat_included: Boolean(form.vat_included),
        ty_le_vat: Number(form.ty_le_vat) || 0,
        gov_badge_url: form.gov_badge_url?.trim() || null,
        gov_verify_url: form.gov_verify_url?.trim() || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('cau_hinh_phap_ly_saas')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        setMessage({ type: 'err', text: `Lưu thất bại: ${error.message}` });
      } else {
        setMessage({
          type: 'ok',
          text: 'Đã lưu cấu hình pháp lý SaaS. Trang chủ sẽ tự cập nhật sau khi cache hết hạn (tối đa 5 phút).',
        });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Đang tải cấu hình pháp lý...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            message.type === 'ok'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tên đơn vị vận hành <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.ten_don_vi}
            onChange={(e) => updateField('ten_don_vi', e.target.value)}
            placeholder="Ví dụ: Hộ kinh doanh VetCare Pro"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Loại hình <span className="text-rose-500">*</span>
          </label>
          <select
            value={form.loai_hinh}
            onChange={(e) => updateField('loai_hinh', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          >
            <option value="ho_kinh_doanh">Hộ kinh doanh</option>
            <option value="doanh_nghiep">Doanh nghiệp</option>
            <option value="ca_nhan">Cá nhân kinh doanh</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Mã số thuế <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.ma_so_thue}
            onChange={(e) => updateField('ma_so_thue', e.target.value)}
            placeholder="Nhập mã số thuế"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Số giấy chứng nhận ĐKKD
          </label>
          <input
            type="text"
            value={form.so_giay_chung_nhan ?? ''}
            onChange={(e) => updateField('so_giay_chung_nhan', e.target.value)}
            placeholder="Số GCN ĐK"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Ngày cấp</label>
          <input
            type="date"
            value={form.ngay_cap ?? ''}
            onChange={(e) => updateField('ngay_cap', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Nơi cấp</label>
          <input
            type="text"
            value={form.noi_cap ?? ''}
            onChange={(e) => updateField('noi_cap', e.target.value)}
            placeholder="Cơ quan cấp"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Người đại diện
          </label>
          <input
            type="text"
            value={form.nguoi_dai_dien ?? ''}
            onChange={(e) => updateField('nguoi_dai_dien', e.target.value)}
            placeholder="Họ và tên người đại diện"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Địa chỉ trụ sở <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.dia_chi_tru_so}
            onChange={(e) => updateField('dia_chi_tru_so', e.target.value)}
            placeholder="Địa chỉ đầy đủ theo ĐKKD"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Hotline <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.hotline}
            onChange={(e) => updateField('hotline', e.target.value)}
            placeholder="0905776737"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Email hỗ trợ <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            required
            value={form.email_ho_tro}
            onChange={(e) => updateField('email_ho_tro', e.target.value)}
            placeholder="support@vetcare.vn"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* VAT */}
      <div className="border-t border-slate-100 pt-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-700">
          Cấu hình thuế GTGT (VAT)
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.vat_included}
              onChange={(e) => updateField('vat_included', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Giá hiển thị đã bao gồm VAT</span>
          </label>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tỷ lệ VAT (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={form.ty_le_vat}
              onChange={(e) => updateField('ty_le_vat', Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Bộ Công Thương */}
      <div className="border-t border-slate-100 pt-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-700">
          Badge Bộ Công Thương (online.gov.vn)
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              URL ảnh logo (gov_badge_url)
            </label>
            <input
              type="url"
              value={form.gov_badge_url ?? ''}
              onChange={(e) => updateField('gov_badge_url', e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              URL xác minh (gov_verify_url)
            </label>
            <input
              type="url"
              value={form.gov_verify_url ?? ''}
              onChange={(e) => updateField('gov_verify_url', e.target.value)}
              placeholder="http://online.gov.vn/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Đang lưu...' : 'Lưu cấu hình pháp lý'}
        </button>
      </div>
    </form>
  );
}
