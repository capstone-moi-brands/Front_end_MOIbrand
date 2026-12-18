import { useCallback } from 'react';
import {
  clearJobMeta,
  getDefaultVacancies,
  isDeadlineExpired,
  isScheduledBeforeOpen,
  isVacancyPublished,
  jobMetaFromVacancy,
  pushHrdNotification,
  saveJobMeta,
  saveVacancies,
  syncVacancyFields,
} from '../../data/jobs';
import { buildJobPayload, jobsApi, normalizeJob } from '../../services/api';

/**
 * Manage HRD vacancy mutations, slot adjustments, priority/schedule updates,
 * modal persistence, and deletion.
 */
export function useHrdVacancies({
  vacancies,
  setVacancies,
  loadFromApi,
  showSavedNotice,
  showDeleteError,
  clearDeleteError,
  closeModal,
}) {
  const updateVacancies = useCallback(
    (updater, message) => {
      setVacancies((prev) => {
        const next = updater(prev).map((v) => syncVacancyFields(v));
        saveVacancies(next);
        return next;
      });
      if (message) showSavedNotice(message);
    },
    [setVacancies, showSavedNotice],
  );

  const handleToggleOpen = (id) => {
    let customMsg = 'Status lowongan diperbarui & tersinkron real-time ke Portal';
    const target = vacancies.find((v) => v.id === id);

    updateVacancies((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        if (v.isOpen) return { ...v, isOpen: false };
        const nextTotal = v.remainingSlot === 0 ? v.filledSlot + 1 : v.totalSlot;
        const expired = isDeadlineExpired(v);
        const beforeOpen = isScheduledBeforeOpen(v);
        if (v.remainingSlot === 0 || expired || beforeOpen) {
          customMsg = expired
            ? 'Lowongan dibuka kembali & ditayangkan di Portal'
            : beforeOpen
              ? 'Jadwal buka dimajukan ke hari ini · Tayang di Portal'
              : 'Lowongan dibuka kembali & kuota ditambah +1';
        }
        return {
          ...v,
          isOpen: true,
          totalSlot: nextTotal,
          openDateISO: beforeOpen ? '' : v.openDateISO,
          autoCloseByDeadline: expired ? false : v.autoCloseByDeadline,
          deadlineISO: v.deadlineISO || '2026-12-31',
        };
      }),
    );

    if (target) {
      const willBeOpen = !target.isOpen;
      if (willBeOpen) {
        const nextTotal = target.remainingSlot === 0 ? target.filledSlot + 1 : target.totalSlot;
        saveJobMeta(target.id, { quota: nextTotal });
      }
      pushHrdNotification({
        type: willBeOpen ? 'open' : 'info',
        jobId: target.id,
        title: willBeOpen ? 'Lowongan Dibuka' : 'Lowongan Ditutup',
        message: willBeOpen
          ? `${target.roleTitle} (${target.name}) sekarang dibuka di Portal.`
          : `${target.roleTitle} (${target.name}) telah ditutup oleh HRD.`,
      });
    }

    showSavedNotice(customMsg);
  };

  const handleAdjustTotalSlot = (id, delta) => {
    updateVacancies(
      (prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          const nextTotal = Math.max(1, v.totalSlot + delta);
          const nextFilled = Math.min(v.filledSlot, nextTotal);
          const nextRemaining = Math.max(0, nextTotal - nextFilled);
          const reopenedBySlot = delta > 0 && v.remainingSlot === 0 && nextRemaining > 0;
          return {
            ...v,
            totalSlot: nextTotal,
            filledSlot: nextFilled,
            remainingSlot: nextRemaining,
            isOpen: nextRemaining === 0 ? false : reopenedBySlot ? true : v.isOpen,
          };
        }),
      'Kuota posisi dibuka diperbarui & tersinkron real-time',
    );
  };

  const handleAdjustFilledSlot = (id, delta) => {
    updateVacancies(
      (prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          const nextFilled = Math.max(0, Math.min(v.totalSlot, v.filledSlot + delta));
          const nextRemaining = Math.max(0, v.totalSlot - nextFilled);
          const reopenedByVacate = delta < 0 && v.remainingSlot === 0 && nextRemaining > 0;
          return {
            ...v,
            filledSlot: nextFilled,
            remainingSlot: nextRemaining,
            isOpen: nextRemaining === 0 ? false : reopenedByVacate ? true : v.isOpen,
          };
        }),
      'Jumlah posisi terisi diperbarui & tersinkron real-time',
    );
  };

  const handlePriorityChange = (id, priority) => {
    const target = vacancies.find((v) => v.id === id);
    let notice = 'Prioritas posisi diperbarui & tersinkron ke Portal';

    saveJobMeta(id, { priority });
    updateVacancies((prev) => prev.map((v) => (v.id === id ? { ...v, priority } : v)));

    if (target) {
      const published = isVacancyPublished(target);
      if (priority === 'closing') {
        if (published) {
          pushHrdNotification({
            type: 'closing',
            jobId: target.id,
            title: 'Info Lowongan Segera Tutup',
            message: `${target.roleTitle} (${target.name}) ditandai Segera Tutup · Sisa ${target.remainingSlot} slot (Tutup: ${target.deadline}).`,
          });
          notice = `Notifikasi "Segera Tutup" untuk ${target.roleTitle} dikirim real-time`;
        } else {
          notice = `Label diubah ke Segera Tutup, tetapi posisi belum tayang di Portal (${target.isOpen ? 'cek tanggal/slot' : 'status masih Ditutup'})`;
        }
      } else if (priority === 'urgent' && published) {
        pushHrdNotification({
          type: 'urgent',
          jobId: target.id,
          title: 'Lowongan Sangat Dibutuhkan',
          message: `${target.roleTitle} (${target.name}) sangat dibutuhkan · Sisa ${target.remainingSlot} slot.`,
        });
      }
    }

    showSavedNotice(notice);
  };

  const handleDateRangeChange = (id, field, value) => {
    let msg = 'Jadwal pendaftaran diperbarui & tersinkron';
    saveJobMeta(id, field === 'openDateISO' ? { openDate: value } : { closeDate: value });
    updateVacancies((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const updated = { ...v, [field]: value };
        if (field === 'deadlineISO' && updated.autoCloseByDeadline !== false && isDeadlineExpired(updated)) {
          msg = 'Tanggal tutup sudah lewat · Lowongan ditutup otomatis';
        }
        return updated;
      }),
    );
    showSavedNotice(msg);
  };

  const handleToggleAutoClose = (id) => {
    const target = vacancies.find((v) => v.id === id);
    if (target) saveJobMeta(id, { autoClose: target.autoCloseByDeadline === false });
    updateVacancies(
      (prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, autoCloseByDeadline: v.autoCloseByDeadline === false } : v,
        ),
      'Pengaturan tutup otomatis diperbarui',
    );
  };

  const handleSaveVacancyModal = async (nextJob, isEditing) => {
    const payload = buildJobPayload(nextJob);
    if (isEditing) {
      await jobsApi.update(nextJob.id, payload);
      const meta = jobMetaFromVacancy(nextJob);
      if (meta) saveJobMeta(nextJob.id, meta);
      updateVacancies(
        (prev) => prev.map((v) => (v.id === nextJob.id ? nextJob : v)),
        `Detail "${nextJob.roleTitle}" berhasil diperbarui`,
      );
      if (isVacancyPublished(nextJob)) {
        pushHrdNotification({
          type: nextJob.priority === 'closing' ? 'closing' : 'open',
          jobId: nextJob.id,
          title: 'Pembaruan Info Lowongan',
          message: `${nextJob.roleTitle} (${nextJob.name}) · Sisa ${nextJob.remainingSlot} dari ${nextJob.totalSlot} slot.`,
        });
      }
      closeModal();
      return;
    }

    const result = await jobsApi.create(payload);
    const created = normalizeJob(result?.job || result?.data?.job || result?.data || result);
    const createdMeta = jobMetaFromVacancy(nextJob);
    if (created?.id && createdMeta) saveJobMeta(created.id, createdMeta);
    await loadFromApi();
    if (isVacancyPublished(nextJob)) {
      pushHrdNotification({
        type: nextJob.priority === 'closing' ? 'closing' : 'open',
        jobId: created?.id || nextJob.id,
        title: 'Lowongan Baru Dibuka',
        message: `${nextJob.roleTitle} (${nextJob.name}) · Sisa ${nextJob.remainingSlot} dari ${nextJob.totalSlot} slot.`,
      });
    }
    showSavedNotice(`Lowongan baru "${nextJob.roleTitle}" dipublikasikan`);
    closeModal();
  };

  const handleDeleteVacancy = async (id) => {
    const target = vacancies.find((v) => v.id === id);
    const label = target?.roleTitle ? `Posisi "${target.roleTitle}"` : 'Lowongan';
    try {
      await jobsApi.delete(id);
    } catch (deleteErr) {
      showDeleteError(`Gagal menghapus ${label}: ${deleteErr?.message || 'terjadi kesalahan pada server.'}`);
      return false;
    }
    clearDeleteError();
    updateVacancies((prev) => prev.filter((v) => v.id !== id), `${label} dihapus`);
    return true;
  };

  const handleResetVacancies = () => {
    const defaults = getDefaultVacancies();
    clearJobMeta();
    setVacancies(defaults);
    saveVacancies(defaults);
    showSavedNotice('12 posisi dikembalikan ke pengaturan awal & tersinkron');
  };

  return {
    handleToggleOpen,
    handleAdjustTotalSlot,
    handleAdjustFilledSlot,
    handlePriorityChange,
    handleDateRangeChange,
    handleToggleAutoClose,
    handleSaveVacancyModal,
    handleDeleteVacancy,
    handleResetVacancies,
  };
}

