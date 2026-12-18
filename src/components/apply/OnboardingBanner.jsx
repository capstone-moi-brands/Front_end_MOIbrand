import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

function OnboardingBanner({
  isProfileIncomplete,
  stepHeadingRef,
  profileLoading,
  onboardingChecklist,
  completedChecklistCount,
  profileProgressPercent,
}) {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 shadow-sm space-y-4 ${
        isProfileIncomplete
          ? 'bg-amber-50 border-amber-200 text-slate-900'
          : 'bg-emerald-50 border-emerald-200 text-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              isProfileIncomplete
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
            }`}
          >
            {isProfileIncomplete ? (
              <>
                <FiAlertCircle size={12} /> Onboarding Pelamar Baru
              </>
            ) : (
              <>
                <FiCheckCircle size={12} /> Profil Lengkap
              </>
            )}
          </span>
          <h2
            ref={stepHeadingRef}
            tabIndex={-1}
            className="text-lg font-bold text-slate-900 outline-none"
          >
            {isProfileIncomplete
              ? 'Lengkapi Profil Kamu Terlebih Dahulu'
              : 'Profil Kamu Sudah Lengkap'}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isProfileIncomplete
              ? 'Data profil akun kamu belum lengkap. Lengkapi bagian wajib di bawah ini satu kali — profil akan tersimpan otomatis untuk lamaran ini dan lamaran berikutnya.'
              : 'Periksa kembali informasi profil di bawah ini atau perbarui jika ada perubahan sebelum memilih dokumen lamaran.'}
          </p>
        </div>
        {profileLoading && (
          <span className="text-[11px] font-medium text-slate-500">
            Menyinkronkan data akun…
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
          <span>Kelengkapan Data Wajib</span>
          <span>
            {completedChecklistCount}/{onboardingChecklist.length} bagian ({profileProgressPercent}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Kelengkapan profil wajib"
          aria-valuenow={profileProgressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-2 rounded-full bg-white/80 border border-slate-200 overflow-hidden"
        >
          <div
            className={`h-full transition-all duration-300 ${
              isProfileIncomplete ? 'bg-[#e87d24]' : 'bg-[#6fb34c]'
            }`}
            style={{ width: `${profileProgressPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {onboardingChecklist.map((item) => (
            <span
              key={item.key}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                item.complete
                  ? 'bg-white text-emerald-800 border-emerald-200'
                  : 'bg-white text-amber-800 border-amber-200'
              }`}
            >
              {item.complete ? (
                <FiCheckCircle size={12} className="text-emerald-600 shrink-0" />
              ) : (
                <FiAlertCircle size={12} className="text-amber-600 shrink-0" />
              )}
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OnboardingBanner;

