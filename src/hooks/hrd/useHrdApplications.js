import { useState } from 'react';
import { pushHrdNotification, saveApplications } from '../../data/jobs';
import {
  applicationsApi,
  extractRescreenScreeningResult,
  rescreenApplication,
} from '../../services/api';
import { getDefaultHrdNoteForStatus } from '../../services/statusMap';

function formatNowTime() {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Manage HRD applicant status updates, HR notes, Resend status emails,
 * AI rescreening, and portal-wide broadcasts.
 */
export function useHrdApplications({
  applications,
  setApplications,
  prevAppCountRef,
  loadFromApi,
  showSavedNotice,
  showActionError,
}) {
  const [statusSavingId, setStatusSavingId] = useState(null);
  const [noteSavingId, setNoteSavingId] = useState(null);
  const [emailSendingId, setEmailSendingId] = useState(null);

  const handleStatusChange = async (appId, nextStatus) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp || targetApp.status === nextStatus) return false;

    const prevStatus = targetApp.status;
    const autoHrMessage = getDefaultHrdNoteForStatus(nextStatus);
    setStatusSavingId(appId);
    let updatedPayload = null;
    try {
      updatedPayload = await applicationsApi.updateStatus(appId, nextStatus, autoHrMessage);
    } catch (err) {
      showActionError(
        `Gagal menyimpan status "${nextStatus}" ke server: ${err?.message || 'terjadi kesalahan pada server.'}`,
      );
      setStatusSavingId(null);
      return false;
    }
    setStatusSavingId(null);

    const syncedHrNote =
      updatedPayload?.application?.hrMessage ||
      updatedPayload?.application?.hrNote ||
      autoHrMessage ||
      targetApp.hrdNote ||
      '';
    const nowLabel = formatNowTime();

    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId ? { ...a, status: nextStatus, hrdNote: syncedHrNote, hrdUpdatedAt: nowLabel } : a,
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    pushHrdNotification({
      type: 'status',
      targetEmail: targetApp.applicantEmail,
      jobId: targetApp.jobId,
      title: `Status Lamaran: ${nextStatus}`,
      message: `Lamaran ${targetApp.applicantName} untuk ${targetApp.jobTitle} kini berstatus "${nextStatus}".`,
    });

    if (
      (nextStatus === 'Diterima' && prevStatus !== 'Diterima') ||
      (prevStatus === 'Diterima' && nextStatus !== 'Diterima')
    ) {
      await loadFromApi();
      showSavedNotice(`Status "${targetApp.applicantName}" → "${nextStatus}" · Kuota terisi tersinkron dari server`);
      return true;
    }

    showSavedNotice(`Status "${targetApp.applicantName}" diubah ke "${nextStatus}"`);
    return true;
  };

  const handleSendApplicantNote = async (appId, noteText) => {
    const targetApp = applications.find((a) => a.id === appId);
    const text = String(noteText ?? '').trim();
    if (!targetApp || !text) return;

    setNoteSavingId(appId);
    try {
      await applicationsApi.updateHrdNote(appId, text);
    } catch (err) {
      showActionError(`Gagal mengirim info ke pelamar: ${err?.message || 'terjadi kesalahan pada server.'}`);
      setNoteSavingId(null);
      return;
    }
    setNoteSavingId(null);

    const nowLabel = formatNowTime();
    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId ? { ...a, hrdNote: text, hrdUpdatedAt: nowLabel } : a,
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    pushHrdNotification({
      type: 'status',
      targetEmail: targetApp.applicantEmail,
      jobId: targetApp.jobId,
      title: `Pesan HRD · ${targetApp.jobTitle}`,
      message: text,
    });

    showSavedNotice(`Info terkirim ke ${targetApp.applicantName}`);
  };

  const handleSendApplicantEmail = async (appId) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return null;

    setEmailSendingId(appId);
    try {
      const result = await applicationsApi.sendEmail(appId);
      showSavedNotice(
        result?.message ||
          `Email status "${targetApp.status}" terkirim ke ${targetApp.applicantEmail || targetApp.applicantName}`,
      );
      return result;
    } catch (err) {
      showActionError(err?.message || 'Gagal mengirim email ke pelamar melalui Resend.');
      throw err;
    } finally {
      setEmailSendingId((prev) => (prev === appId ? null : prev));
    }
  };

  const handleRescreenApplicant = async (appId) => {
    const targetApp = applications.find((a) => a.id === appId);
    const result = await rescreenApplication(appId);
    const screeningResult = extractRescreenScreeningResult(result);

    if (!screeningResult) {
      throw new Error(result?.message || 'Server tidak mengembalikan hasil screening AI yang valid.');
    }

    const nowLabel = formatNowTime();
    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId
          ? { ...a, screeningResult, aiScreeningChoice: 'agree', hrdUpdatedAt: nowLabel }
          : a,
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    showSavedNotice(`Skor AI ${targetApp?.applicantName || 'pelamar'} berhasil dihitung ulang`);
    return screeningResult;
  };

  const handleSendBroadcast = (message) => {
    pushHrdNotification({
      type: 'broadcast',
      title: 'Pengumuman HRD MOI Fresh',
      message,
    });
    showSavedNotice('Pengumuman dikirim real-time ke Portal Pelamar');
  };

  return {
    statusSavingId,
    noteSavingId,
    emailSendingId,
    handleStatusChange,
    handleSendApplicantNote,
    handleSendApplicantEmail,
    handleRescreenApplicant,
    handleSendBroadcast,
  };
}

