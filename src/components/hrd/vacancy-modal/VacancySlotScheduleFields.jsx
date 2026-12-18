function VacancySlotScheduleFields({
  register,
  errors,
  setValue,
  parsedTotalSlot,
  parsedFilledSlot,
}) {
  return (
    <>
      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">
          Kuota Dibuka (Total Posisi) *
        </label>
        <input
          type="number"
          autoComplete="off"
          min={1}
          max={99}
          aria-invalid={Boolean(errors.totalSlot)}
          {...register('totalSlot', {
            onChange: (e) => {
              const raw = e.target.value;
              if (raw === '') return;
              const nextTotal = Math.max(1, Math.min(99, Number(raw) || 1));
              if (String(nextTotal) !== raw) {
                setValue('totalSlot', String(nextTotal), { shouldValidate: true });
              }
              if (parsedFilledSlot > nextTotal) {
                setValue('filledSlot', String(nextTotal));
              }
            },
          })}
          placeholder="Contoh: 3"
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.totalSlot && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.totalSlot.message}</p>
        )}
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">
          Sudah Terisi Saat Ini
        </label>
        <input
          type="number"
          autoComplete="off"
          min={0}
          max={Math.max(1, parsedTotalSlot || 99)}
          aria-invalid={Boolean(errors.filledSlot)}
          {...register('filledSlot', {
            onChange: (e) => {
              const raw = e.target.value;
              if (raw === '') return;
              const maxAllowed = Math.max(1, parsedTotalSlot || 99);
              const val = Math.max(0, Math.min(maxAllowed, Number(raw) || 0));
              if (String(val) !== raw) {
                setValue('filledSlot', String(val), { shouldValidate: true });
              }
            },
          })}
          placeholder="0"
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.filledSlot && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.filledSlot.message}</p>
        )}
        {parsedTotalSlot > 0 && (
          <p className="text-[10px] text-[#9be276] mt-1">
            Sisa slot tersedia: {Math.max(0, parsedTotalSlot - parsedFilledSlot)} dari {parsedTotalSlot}
          </p>
        )}
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Mulai Buka Pendaftaran</label>
        <input
          type="date"
          autoComplete="off"
          {...register('openDateISO')}
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
        />
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Tanggal Tutup Lowongan</label>
        <input
          type="date"
          autoComplete="off"
          {...register('deadlineISO')}
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
        />
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Prioritas</label>
        <select
          autoComplete="off"
          {...register('priority')}
          className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
        >
          <option value="">-- Pilih Prioritas --</option>
          <option value="urgent">🔥 Sangat Dibutuhkan</option>
          <option value="closing">⏳ Segera Tutup</option>
          <option value="new">✨ Baru Dibuka</option>
        </select>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Tipe Kerja</label>
        <input
          type="text"
          autoComplete="off"
          {...register('workType')}
          placeholder="Contoh: Full time"
          className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
      </div>
    </>
  );
}

export default VacancySlotScheduleFields;

