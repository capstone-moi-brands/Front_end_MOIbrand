import { useId } from 'react';
import { FiCpu } from 'react-icons/fi';

const DESCRIPTION_PLACEHOLDER =
  'Contoh:\nMenjalankan standar operasional MOI Fresh secara konsisten.\nMenjaga kualitas produk dan pelayanan pelanggan.';
const SPECIFICATION_PLACEHOLDER =
  'Contoh:\nPendidikan minimal SMA/SMK sederajat.\nJujur, teliti, dan siap bekerja dalam tim.';

export function VacancyPlacementFields({ register }) {
  const baseId = useId();
  const addressId = `${baseId}-address`;
  const isOpenId = `${baseId}-is-open`;
  const autoCloseId = `${baseId}-auto-close`;

  return (
    <>
      <div className="sm:col-span-2">
        <label htmlFor={addressId} className="block text-[11px] font-medium text-white/70 mb-1">
          Lokasi Penempatan
        </label>
        <input
          id={addressId}
          type="text"
          autoComplete="off"
          {...register('address')}
          placeholder="Contoh: Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah"
          className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
      </div>

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
        <label htmlFor={isOpenId} className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
          <input id={isOpenId} type="checkbox" {...register('isOpen')} className="accent-[#6fb34c] w-4 h-4" />
          Tampilkan sebagai lowongan dibuka
        </label>
        <label htmlFor={autoCloseId} className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
          <input id={autoCloseId} type="checkbox" {...register('autoCloseByDeadline')} className="accent-[#ef9c44] w-4 h-4" />
          Tutup otomatis jika melewati tanggal tutup
        </label>
      </div>
    </>
  );
}

export function VacancyDetailsFields({ register, errors }) {
  const baseId = useId();
  const descriptionId = `${baseId}-description`;
  const specId = `${baseId}-spec`;
  const aiNoteId = `${baseId}-ai-note`;

  return (
    <div className="space-y-4">
      <div
        id={aiNoteId}
        role="note"
        className="flex items-start gap-3 rounded-2xl bg-gradient-to-br from-sky-500/14 via-white/[0.05] to-white/[0.03] border border-sky-400/30 px-3.5 py-3"
      >
        <span className="w-7 h-7 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center shrink-0 mt-0.5">
          <FiCpu size={14} className="text-sky-300" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-sky-100">Catatan AI Screening</p>
          <p className="text-xs text-white/85 mt-0.5 leading-relaxed">
            Berikan Kriteria yang jelas agar AI dapat lebih jelas juga dalam melakukan screening.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor={descriptionId} className="block text-[11px] font-medium text-white/70 mb-1.5">
          Deskripsi Tugas (1 poin per baris) *
        </label>
        <textarea
          id={descriptionId}
          rows={5}
          autoComplete="off"
          aria-describedby={aiNoteId}
          aria-invalid={Boolean(errors.descriptionText)}
          {...register('descriptionText')}
          placeholder={DESCRIPTION_PLACEHOLDER}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 resize-y leading-relaxed focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.descriptionText && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.descriptionText.message}</p>
        )}
      </div>

      <div>
        <label htmlFor={specId} className="block text-[11px] font-medium text-white/70 mb-1.5">
          Kualifikasi (1 poin per baris) *
        </label>
        <textarea
          id={specId}
          rows={5}
          autoComplete="off"
          aria-describedby={aiNoteId}
          aria-invalid={Boolean(errors.specText)}
          {...register('specText')}
          placeholder={SPECIFICATION_PLACEHOLDER}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 resize-y leading-relaxed focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.specText && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.specText.message}</p>
        )}
      </div>
    </div>
  );
}

export default VacancyDetailsFields;

