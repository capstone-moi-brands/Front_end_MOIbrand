import { useId } from "react";
import { useTheme } from "../../../context/ThemeContext";

function VacancySlotScheduleFields({
  register,
  errors,
  setValue,
  parsedFilledSlot,
}) {
  const { isLight } = useTheme();
  const baseId = useId();
  const totalSlotId = `${baseId}-total-slot`;
  const workTypeId = `${baseId}-work-type`;
  const priorityId = `${baseId}-priority`;
  const openDateId = `${baseId}-open-date`;
  const deadlineDateId = `${baseId}-deadline-date`;

  const dateInputClass = `w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44] ${
    isLight
      ? "[color-scheme:light] accent-[#F4721E]"
      : "[color-scheme:dark] accent-[#ef9c44]"
  }`;

  return (
    <>
      <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label
            htmlFor={totalSlotId}
            className="block text-[11px] font-medium text-white/70 mb-1"
          >
            Kuota Dibuka (Total Posisi) *
          </label>
          <input
            id={totalSlotId}
            type="number"
            autoComplete="off"
            min={1}
            max={99}
            aria-invalid={Boolean(errors.totalSlot)}
            {...register("totalSlot", {
              onChange: (e) => {
                const raw = e.target.value;
                if (raw === "") return;
                const nextTotal = Math.max(1, Math.min(99, Number(raw) || 1));
                if (String(nextTotal) !== raw) {
                  setValue("totalSlot", String(nextTotal), {
                    shouldValidate: true,
                  });
                }
                if (parsedFilledSlot > nextTotal) {
                  setValue("filledSlot", String(nextTotal));
                }
              },
            })}
            placeholder="Contoh: 3"
            className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
          />
          {errors.totalSlot && (
            <p role="alert" className="text-[11px] text-rose-300 mt-1">
              {errors.totalSlot.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={workTypeId}
            className="block text-[11px] font-medium text-white/70 mb-1"
          >
            Tipe Kerja
          </label>
          <input
            id={workTypeId}
            type="text"
            autoComplete="off"
            {...register("workType")}
            placeholder="Contoh: Full time"
            className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
          />
        </div>

        <div>
          <label
            htmlFor={priorityId}
            className="block text-[11px] font-medium text-white/70 mb-1"
          >
            Prioritas
          </label>
          <select
            id={priorityId}
            autoComplete="off"
            {...register("priority")}
            className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
          >
            <option value="">-- Pilih Prioritas --</option>
            <option value="urgent">🔥 Sangat Dibutuhkan</option>
            <option value="closing">⏳ Segera Tutup</option>
            <option value="new">✨ Baru Dibuka</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={openDateId}
          className="block text-[11px] font-medium text-white/70 mb-1"
        >
          Mulai Buka Pendaftaran
        </label>
        <input
          id={openDateId}
          type="date"
          autoComplete="off"
          {...register("openDateISO")}
          className={dateInputClass}
        />
      </div>

      <div>
        <label
          htmlFor={deadlineDateId}
          className="block text-[11px] font-medium text-white/70 mb-1"
        >
          Tanggal Tutup Lowongan
        </label>
        <input
          id={deadlineDateId}
          type="date"
          autoComplete="off"
          {...register("deadlineISO")}
          className={dateInputClass}
        />
      </div>
    </>
  );
}

export default VacancySlotScheduleFields;
