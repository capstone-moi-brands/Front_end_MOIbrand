function VacancyBasicFields({ register, errors, brandOptions, departmentOptions }) {
  return (
    <>
      <div className="sm:col-span-2">
        <label className="block text-[11px] font-medium text-white/70 mb-1">
          Nama Posisi / Jabatan *
        </label>
        <input
          type="text"
          autoComplete="off"
          aria-invalid={Boolean(errors.roleTitle)}
          {...register('roleTitle')}
          placeholder="Contoh: Outlet Crew — Kasir & Beverage"
          className="w-full px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
        />
        {errors.roleTitle && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">
            {errors.roleTitle.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Brand / Unit *</label>
        <select
          autoComplete="off"
          aria-invalid={Boolean(errors.brandName)}
          {...register('brandName')}
          className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
        >
          <option value="">-- Pilih Brand / Unit --</option>
          {brandOptions.map((b) => (
            <option key={b.name} value={b.name}>{b.name}</option>
          ))}
        </select>
        {errors.brandName && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.brandName.message}</p>
        )}
      </div>

      <div>
        <label className="block text-[11px] font-medium text-white/70 mb-1">Divisi / Departemen *</label>
        <select
          autoComplete="off"
          aria-invalid={Boolean(errors.department)}
          {...register('department')}
          className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
        >
          <option value="">-- Pilih Divisi / Departemen --</option>
          {departmentOptions.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {errors.department && (
          <p role="alert" className="text-[11px] text-rose-300 mt-1">{errors.department.message}</p>
        )}
      </div>
    </>
  );
}

export default VacancyBasicFields;

