import { Controller } from 'react-hook-form';
import { FiEdit2, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import AvatarImage from '../common/AvatarImage';

function ContactInfoCard({
  fieldIdPrefix,
  control,
  errors,
  profilePhoto,
  applicantName,
  applicantLocation,
  applicantPhone,
  applicantEmail,
  isContactComplete,
  editingBanner,
  setEditingBanner,
  showContactInputs,
  hasContactError,
  contactErrorMessages,
  markProfileDirty,
}) {
  return (
    <div
      className={`relative rounded-xl p-5 sm:p-6 bg-white border text-slate-900 shadow-sm ${
        hasContactError ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
      }`}
    >
      {isContactComplete && (
        <button
          type="button"
          onClick={() => setEditingBanner((e) => !e)}
          title={editingBanner ? 'Tutup edit kontak' : 'Edit info pelamar'}
          aria-label={editingBanner ? 'Tutup edit kontak' : 'Edit info pelamar'}
          className="absolute top-4 right-4 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer"
        >
          <FiEdit2 size={12} />
          {editingBanner ? 'Selesai' : 'Ubah'}
        </button>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-2xl flex items-center justify-center shrink-0 overflow-hidden">
          <AvatarImage
            src={profilePhoto}
            alt="Foto profil"
            fallback={(applicantName.trim() || 'P').charAt(0).toUpperCase()}
          />
        </div>

        {showContactInputs ? (
          <div className="flex-1 space-y-3 pr-0 sm:pr-16">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Data Diri &amp; Kontak <span className="text-red-600">*</span>
              </h3>
              <p className="text-xs text-slate-500">
                {isContactComplete
                  ? 'Perbarui nama, domisili, atau nomor telepon aktif kamu.'
                  : 'Lengkapi data kontak agar HRD dapat menghubungi kamu.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor={`${fieldIdPrefix}-name`}
                  className="block text-[11px] font-medium text-slate-700"
                >
                  Nama lengkap <span className="text-red-600">*</span>
                </label>
                <Controller
                  control={control}
                  name="applicantName"
                  render={({ field }) => (
                    <input
                      id={`${fieldIdPrefix}-name`}
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      aria-invalid={Boolean(errors.applicantName)}
                      value={field.value}
                      onChange={(e) => {
                        markProfileDirty('name');
                        field.onChange(e);
                      }}
                      onBlur={field.onBlur}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                    />
                  )}
                />
                {errors.applicantName && (
                  <p role="alert" className="text-[11px] text-rose-600">
                    {errors.applicantName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${fieldIdPrefix}-location`}
                  className="block text-[11px] font-medium text-slate-700"
                >
                  Kota / domisili <span className="text-red-600">*</span>
                </label>
                <Controller
                  control={control}
                  name="applicantLocation"
                  render={({ field }) => (
                    <input
                      id={`${fieldIdPrefix}-location`}
                      type="text"
                      autoComplete="address-level2"
                      enterKeyHint="next"
                      aria-invalid={Boolean(errors.applicantLocation)}
                      value={field.value}
                      onChange={(e) => {
                        markProfileDirty('location');
                        field.onChange(e);
                      }}
                      onBlur={field.onBlur}
                      placeholder="Contoh: Semarang, Jawa Tengah"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                    />
                  )}
                />
                {errors.applicantLocation && (
                  <p role="alert" className="text-[11px] text-rose-600">
                    {errors.applicantLocation.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${fieldIdPrefix}-phone`}
                  className="block text-[11px] font-medium text-slate-700"
                >
                  Nomor telepon / WhatsApp <span className="text-red-600">*</span>
                </label>
                <Controller
                  control={control}
                  name="applicantPhone"
                  render={({ field }) => (
                    <input
                      id={`${fieldIdPrefix}-phone`}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      aria-invalid={Boolean(errors.applicantPhone)}
                      value={field.value}
                      onChange={(e) => {
                        markProfileDirty('phone');
                        field.onChange(e);
                      }}
                      onBlur={field.onBlur}
                      placeholder="Contoh: 081234567890"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                    />
                  )}
                />
                {errors.applicantPhone && (
                  <p role="alert" className="text-[11px] text-rose-600">
                    {errors.applicantPhone.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-700">
                  Email akun
                </span>
                <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-1.5 truncate">
                  <FiMail size={12} className="shrink-0 text-slate-500" />
                  <span className="truncate">{applicantEmail || 'Terhubung dengan akun'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-1 pr-16">
            <h3 className="text-base font-bold text-slate-900">{applicantName}</h3>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <FiMapPin size={12} className="text-slate-400" /> {applicantLocation}
            </p>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <FiPhone size={12} className="text-slate-400" /> {applicantPhone}
            </p>
            <p className="text-xs text-slate-800 font-medium flex items-center gap-1.5">
              <FiMail size={12} className="text-slate-500" /> {applicantEmail || 'Terhubung dengan akun'}
            </p>
          </div>
        )}
      </div>

      {hasContactError && (
        <p role="alert" className="mt-3 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
          {contactErrorMessages.join(' ')}
        </p>
      )}
    </div>
  );
}

export default ContactInfoCard;

