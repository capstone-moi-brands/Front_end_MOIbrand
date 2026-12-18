const DESCRIPTION_PLACEHOLDER =
  'Contoh:\nMenjalankan standar operasional MOI Fresh secara konsisten.\nMenjaga kualitas produk dan pelayanan pelanggan.';
const SPECIFICATION_PLACEHOLDER =
  'Contoh:\nPendidikan minimal SMA/SMK sederajat.\nJujur, teliti, dan siap bekerja dalam tim.';

function VacancyDetailsFields({ register, errors }) {
  return (
    <>
      <div className="sm:col-span-2">
        <label className="block text-[11px] font-medium text-white/70 mb-1">Lokasi Penempatan</label>
        <input
          type="text"
          autoComplete="off"
          {...register('address')}
          placeholder="Contoh: Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah"
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
      </div>

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
        <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
          <input type="checkbox" {...register('isOpen')} className="accent-[#6fb34c] w-4 h-4" />
          Tampilkan sebagai lowongan dibuka
        </label>
        <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
          <input type="checkbox" {...register('autoCloseByDeadline')} className="accent-[#ef9c44] w-4 h-4" />
          Tutup otomatis jika melewati tanggal tutup
        </label>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">
          Deskripsi Tugas (1 poin per baris) *
        </label>
        <textarea
          rows={3}
          autoComplete="off"
          aria-invalid={Boolean(errors.descriptionText)}
          {...register('descriptionText')}
          placeholder={DESCRIPTION_PLACEHOLDER}
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.descriptionText && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.descriptionText.message}</p>
        )}
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">
          Kualifikasi (1 poin per baris) *
        </label>
        <textarea
          rows={3}
          autoComplete="off"
          aria-invalid={Boolean(errors.specText)}
          {...register('specText')}
          placeholder={SPECIFICATION_PLACEHOLDER}
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.specText && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.specText.message}</p>
        )}
      </div>
    </>
  );
}

export default VacancyDetailsFields;

