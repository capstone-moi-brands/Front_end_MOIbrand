import { FiUsers } from 'react-icons/fi';

function HRDAccountList({ hrAccounts, loadingAccounts, accountsError, currentUserEmail }) {
  return (
    <div className="pt-3 border-t border-white/10 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
          <FiUsers size={12} className="text-[#ef9c44]" />
          Akun HR Terdaftar ({hrAccounts.length})
        </span>
        {loadingAccounts && <span className="text-[10.5px] text-white/55">Memuat…</span>}
      </div>

      {accountsError ? (
        <p className="text-[11px] text-rose-200">{accountsError}</p>
      ) : hrAccounts.length === 0 && !loadingAccounts ? (
        <p className="text-[11px] text-white/55">Belum ada akun HR terdaftar.</p>
      ) : (
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {hrAccounts.map((acc) => {
            const isSelf =
              Boolean(currentUserEmail) &&
              acc.email?.toLowerCase() === currentUserEmail.toLowerCase();
            return (
              <div
                key={acc.id}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-white truncate">{acc.name}</p>
                  <p className="text-[10.5px] text-white/55 truncate">{acc.email}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                    isSelf
                      ? 'bg-[#6fb34c]/20 border-[#6fb34c]/40 text-[#a7e883]'
                      : 'bg-white/[0.06] border-white/15 text-white/75'
                  }`}
                >
                  {isSelf ? 'Anda' : 'HR'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HRDAccountList;

