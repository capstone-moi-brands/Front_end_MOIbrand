import { FiCamera, FiUpload } from 'react-icons/fi';
import AvatarImage from '../common/AvatarImage';

function ProfilePhotoCard({ photoInputRef, profilePhoto, photoError, handlePhotoUpload }) {
  return (
    <div className="rounded-xl bg-white border border-slate-200 p-6 text-center shadow-sm">
      <div className="w-16 h-16 rounded-xl mx-auto mb-3 overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
        <AvatarImage
          src={profilePhoto}
          alt="Profil"
          fallback={<FiCamera size={22} className="text-slate-400" />}
        />
      </div>
      <h3 className="text-sm font-bold text-slate-900">
        Yuk pasang foto terbaikmu! <span className="text-slate-400 font-normal">(Opsional)</span>
      </h3>
      <p className="text-xs text-slate-500 mt-1 mb-4">
        Dengan foto profil yang jelas (JPG/PNG/WEBP, maks. 3 MB), perusahaan akan lebih mudah mengenalimu.
      </p>
      <button
        type="button"
        onClick={() => photoInputRef.current?.click()}
        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white transition-colors cursor-pointer"
      >
        <FiUpload size={13} /> {profilePhoto ? 'Ganti foto profil' : 'Pasang foto profil'}
      </button>
      <input
        ref={photoInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handlePhotoUpload}
        className="hidden"
      />
      {photoError && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
          {photoError}
        </p>
      )}
    </div>
  );
}

export default ProfilePhotoCard;

