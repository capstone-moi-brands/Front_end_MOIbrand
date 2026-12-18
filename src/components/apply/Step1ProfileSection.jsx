import { FiArrowRight } from 'react-icons/fi';
import OnboardingBanner from './OnboardingBanner';
import ContactInfoCard from './ContactInfoCard';
import ProfilePhotoCard from './ProfilePhotoCard';
import CareerHistoryCard from './CareerHistoryCard';
import EducationSkillsCard from './EducationSkillsCard';

function Step1ProfileSection({ state }) {
  const {
    fieldIdPrefix,
    stepHeadingRef,
    photoInputRef,
    form: { control, setValue, clearErrors },
    errors,
    profileLoading,
    savingProfile,
    profileSaveError,
    applicantName,
    applicantLocation,
    applicantPhone,
    applicantEmail,
    freshGrad,
    careers,
    educations,
    certificates,
    skills,
    editingBanner,
    setEditingBanner,
    profilePhoto,
    photoError,
    isContactComplete,
    showContactInputs,
    onboardingChecklist,
    completedChecklistCount,
    isProfileIncomplete,
    profileProgressPercent,
    hasContactError,
    contactErrorMessages,
    step0ErrorMessages,
    markProfileDirty,
    handlePhotoUpload,
    handleNextStep,
  } = state;

  return (
    <div className="space-y-5">
      <OnboardingBanner
        isProfileIncomplete={isProfileIncomplete}
        stepHeadingRef={stepHeadingRef}
        profileLoading={profileLoading}
        onboardingChecklist={onboardingChecklist}
        completedChecklistCount={completedChecklistCount}
        profileProgressPercent={profileProgressPercent}
      />

      <ContactInfoCard
        fieldIdPrefix={fieldIdPrefix}
        control={control}
        errors={errors}
        profilePhoto={profilePhoto}
        applicantName={applicantName}
        applicantLocation={applicantLocation}
        applicantPhone={applicantPhone}
        applicantEmail={applicantEmail}
        isContactComplete={isContactComplete}
        editingBanner={editingBanner}
        setEditingBanner={setEditingBanner}
        showContactInputs={showContactInputs}
        hasContactError={hasContactError}
        contactErrorMessages={contactErrorMessages}
        markProfileDirty={markProfileDirty}
      />

      <ProfilePhotoCard
        photoInputRef={photoInputRef}
        profilePhoto={profilePhoto}
        photoError={photoError}
        handlePhotoUpload={handlePhotoUpload}
      />

      <CareerHistoryCard
        fieldIdPrefix={fieldIdPrefix}
        freshGrad={freshGrad}
        careers={careers}
        errors={errors}
        setValue={setValue}
        clearErrors={clearErrors}
        markProfileDirty={markProfileDirty}
      />

      <EducationSkillsCard
        educations={educations}
        certificates={certificates}
        skills={skills}
        errors={errors}
        setValue={setValue}
        clearErrors={clearErrors}
        markProfileDirty={markProfileDirty}
      />

      {profileSaveError && (
        <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700">
          {profileSaveError}
        </p>
      )}

      {step0ErrorMessages.length > 0 && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1">
          <p className="font-semibold text-rose-800">
            Lengkapi profil wajib berikut sebelum lanjut ke tahap berikutnya:
          </p>
          <ul className="list-disc list-inside space-y-0.5">
            {step0ErrorMessages.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={savingProfile}
          onClick={() => handleNextStep(0)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {savingProfile ? 'Menyimpan Profil…' : 'Simpan & Lanjut'} <FiArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

export default Step1ProfileSection;

