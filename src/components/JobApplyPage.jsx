import { useTheme } from '../context/ThemeContext';
import { getApplyAmbientBackground } from '../constants/applyOptions';
import { useJobApplyForm } from '../hooks/useJobApplyForm';
import ApplySubmittedScreen from './apply/ApplySubmittedScreen';
import ApplyStepper, { ApplyTopHeader } from './apply/ApplyHeaderStepper';
import Step1ProfileSection from './apply/Step1ProfileSection';
import Step2DocumentsSection from './apply/Step2DocumentsSection';
import Step3QuestionsSection from './apply/Step3QuestionsSection';
import Step4ReviewSection from './apply/Step4ReviewSection';
import AiScreeningModal from './apply/AiScreeningModal';

function JobApplyPage({
  job,
  user,
  alreadyApplied = false,
  onProfileUpdated,
  onBackToDetail,
  onFinishDone,
}) {
  const { isLight } = useTheme();
  const state = useJobApplyForm({
    job,
    user,
    alreadyApplied,
    onProfileUpdated,
  });

  if (state.submitted) {
    return (
      <ApplySubmittedScreen
        isLight={isLight}
        applicantName={state.applicantName}
        applicantEmail={state.applicantEmail}
        job={job}
        onFinishDone={onFinishDone}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-slate-900 pb-16">
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{ background: getApplyAmbientBackground(isLight) }}
      />

      <ApplyTopHeader job={job} onBackToDetail={onBackToDetail} />

      <main className="relative z-10 max-w-[780px] mx-auto px-5 sm:px-8 pt-8">
        <ApplyStepper step={state.step} onSelectStep={state.goToStep} />

        {state.step === 0 && <Step1ProfileSection state={state} />}
        {state.step === 1 && <Step2DocumentsSection state={state} />}
        {state.step === 2 && <Step3QuestionsSection job={job} state={state} />}
        {state.step === 3 && <Step4ReviewSection job={job} state={state} />}
      </main>

      {state.showAiProcessModal && (
        <AiScreeningModal onClose={() => state.setShowAiProcessModal(false)} />
      )}
    </div>
  );
}

export default JobApplyPage;
