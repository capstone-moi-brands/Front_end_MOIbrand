import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiBell, FiSend } from 'react-icons/fi';
import { broadcastSchema } from '../../../schemas/hrdSchema';
import { getGlassEnterMotion } from '../hrdTheme';

function HRDBroadcastCard({ cardStyle, closingCount, onSendBroadcast }) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(broadcastSchema),
    defaultValues: { message: '' },
  });
  const broadcastText = useWatch({ control, name: 'message' }) || '';

  const onSubmit = (values) => {
    onSendBroadcast(values.message);
    reset();
  };

  return (
    <motion.form
      {...getGlassEnterMotion(5)}
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      style={cardStyle}
      className="rounded-2xl border border-white/16 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-[#ef9c44]/20 border border-[#ef9c44]/40 flex items-center justify-center">
          <FiBell size={16} className="text-[#ef9c44]" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">Kirim Info Real-Time ke Portal Pelamar</p>
          <p className="text-[11px] text-white/55">
            Saat ini ada <strong className="text-amber-200">{closingCount}</strong> lowongan
            berstatus Segera Tutup yang tayang di Portal.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 lg:max-w-xl">
        <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2">
          <input
            type="text"
            aria-invalid={Boolean(errors.message)}
            {...register('message')}
            placeholder="Tulis pengumuman cepat untuk pelamar (mis. Segera daftar sebelum tutup)..."
            className="w-full px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
          />
          <button
            type="submit"
            disabled={!broadcastText.trim()}
            className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <FiSend size={12} />
            Kirim Info
          </button>
          <button
            type="button"
            onClick={() =>
              onSendBroadcast(
                `Pengingat HRD: ${closingCount} posisi bertanda Segera Tutup masih menerima lamaran saat ini.`,
              )
            }
            className="btn-glass px-3.5 py-2 rounded-full text-[11px] font-medium text-amber-200 cursor-pointer shrink-0"
          >
            Blast Info Segera Tutup
          </button>
        </div>
        {errors.message && (
          <p role="alert" className="text-[11px] text-rose-300 pl-2">
            {errors.message.message}
          </p>
        )}
      </div>
    </motion.form>
  );
}

export default HRDBroadcastCard;

