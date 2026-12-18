import { FiInfo, FiX } from 'react-icons/fi';

function AiScreeningModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4 text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#071f4a]/10 text-[#071f4a] flex items-center justify-center shrink-0">
              <FiInfo size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Proses Screening AI MOI Fresh
              </h3>
              <p className="text-[11px] text-slate-500">
                PT Tangga Hijau Kreasi (MOI Fresh)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="space-y-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-semibold text-slate-900">1. Analisis Kecocokan Awal oleh AI</p>
            <p>
              Sistem AI membantu membaca ringkasan CV, pengalaman, dan keahlian Anda untuk mencocokkannya dengan
              kebutuhan posisi yang dilamar agar proses seleksi lebih cepat dan terstruktur.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-semibold text-slate-900">2. Keputusan Akhir oleh Tim HR</p>
            <p>
              AI tidak pernah mengambil keputusan penerimaan secara otomatis. Seluruh keputusan seleksi dan
              wawancara tetap dilakukan langsung oleh tim HR PT Tangga Hijau Kreasi.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-semibold text-slate-900">3. Kerahasiaan Data</p>
            <p>
              Data lamaran Anda diproses secara aman dan hanya digunakan untuk keperluan rekrutmen PT Tangga Hijau
              Kreasi (MOI Fresh).
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#071f4a] hover:bg-[#0b2a6f] text-xs font-semibold text-white cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}

export default AiScreeningModal;

