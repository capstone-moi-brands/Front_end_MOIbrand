import { FiCheckCircle } from 'react-icons/fi';
import { getApplyAmbientBackground } from '../../constants/applyOptions';

function ApplySubmittedScreen({ isLight, applicantName, applicantEmail, job, onFinishDone }) {
  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-slate-900 flex items-center justify-center p-6">
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{ background: getApplyAmbientBackground(isLight) }}
      />
      <div className="relative z-10 max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-2xl">
        <FiCheckCircle size={52} className="text-emerald-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Lamaran Berhasil Dikirim!
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Terima kasih <strong className="text-slate-900">{applicantName}</strong>. Lamaran kamu untuk posisi{' '}
          <strong className="text-[#e07018]">{job.name}</strong> di{' '}
          <strong className="text-slate-900">{job.company}</strong> telah kami terima. Konfirmasi akan dikirim ke{' '}
          <span className="text-blue-700 font-medium">{applicantEmail}</span>.
        </p>
        <button
          type="button"
          onClick={onFinishDone}
          className="px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Kembali ke Portal Lowongan
        </button>
      </div>
    </div>
  );
}

export default ApplySubmittedScreen;

