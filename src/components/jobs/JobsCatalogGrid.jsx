import { FiRefreshCw, FiSearch, FiX } from 'react-icons/fi';
import JobCatalogCard from './JobCatalogCard';

function JobsCatalogGrid({
  gridJobs,
  openVacanciesCount,
  totalVacanciesCount,
  filterOptions,
  priorityFilter,
  searchQuery,
  loading,
  error,
  isLight,
  isHrd,
  appliedJobIds,
  bookmarkedJobIds,
  onSearchChange,
  onSelectFilter,
  onResetFilters,
  onRefresh,
  onToggleBookmark,
}) {
  return (
    <section
      id="daftar-lowongan-grid"
      aria-labelledby="jobs-grid-heading"
      className="w-full max-w-[1220px] mx-auto mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-white/12 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${isLight ? 'text-[#C95208]' : 'text-[#ef9c44]'}`}>
            Direktori Lowongan
          </p>
          <h2 id="jobs-grid-heading" className="font-serif-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
            Semua Posisi Terbuka
          </h2>
          <p className="text-xs sm:text-sm text-white/70">
            Menampilkan <strong className="text-white">{gridJobs.length}</strong> dari{' '}
            <strong className="text-white">{openVacanciesCount}</strong> lowongan aktif.{' '}
            {isHrd
              ? 'Mode preview HR — fitur lamar dinonaktifkan untuk akun role HR.'
              : 'Pilih posisi untuk membaca detail atau langsung melamar.'}
          </p>
        </div>

        <search className="w-full lg:w-[360px]">
          <label htmlFor="jobs-grid-search" className="sr-only">
            Cari posisi, brand, atau lokasi penempatan
          </label>
          <div className="relative">
            <FiSearch
              size={15}
              aria-hidden="true"
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isLight ? 'text-[#4D6080]' : 'text-white/55'}`}
            />
            <input
              id="jobs-grid-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari posisi, brand, atau lokasi..."
              className={`w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isLight
                  ? 'bg-[#FDF9F4] border-[#4D6080]/30 text-[#223047] placeholder:text-[#4D6080]/70 focus-visible:outline-[#F4721E] focus:border-[#F4721E]'
                  : 'bg-[#12160e] border-white/20 text-white placeholder:text-white/55 focus-visible:outline-[#ef9c44] focus:border-[#ef9c44]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus kata kunci pencarian"
                className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  isLight ? 'text-[#4D6080] hover:bg-[#4D6080]/10 hover:text-[#223047]' : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                <FiX size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </search>
      </div>

      <div role="group" aria-label="Filter kategori lowongan" className="flex flex-wrap items-center gap-2">
        {filterOptions.map((opt) => {
          const active = priorityFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFilter(opt.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                active
                  ? 'bg-[#e87d24] text-white border-[#ffbe78]/60 shadow-[0_4px_14px_rgba(232,125,36,0.35)]'
                  : 'bg-white/[0.05] text-white/70 border-white/10 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {loading && totalVacanciesCount === 0 ? (
        <div
          role="status"
          className={`rounded-2xl border p-8 text-center space-y-2 ${
            isLight ? 'bg-[#FDF9F4] border-[#4D6080]/20 text-[#223047]' : 'bg-[#12160e] border-white/12 text-white'
          }`}
        >
          <span className="inline-block w-5 h-5 rounded-full border-2 border-current/25 border-t-[#e87d24] animate-spin" />
          <p className="text-sm font-semibold">Memuat daftar lowongan kerja…</p>
          <p className="text-xs text-white/65">Menghubungkan ke server lowongan PT Tangga Hijau Kreasi.</p>
        </div>
      ) : error && gridJobs.length === 0 ? (
        <div
          role="alert"
          className={`rounded-2xl border p-8 text-center space-y-3 ${
            isLight ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-rose-950/40 border-rose-400/35 text-rose-100'
          }`}
        >
          <p className="text-sm font-semibold">Gagal memuat daftar lowongan</p>
          <p className="text-xs opacity-85">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
          >
            <FiRefreshCw size={14} aria-hidden="true" />
            Coba Muat Ulang
          </button>
        </div>
      ) : gridJobs.length === 0 ? (
        <div
          className={`rounded-2xl border p-8 text-center space-y-3 ${
            isLight ? 'bg-[#FDF9F4] border-[#4D6080]/20 text-[#223047]' : 'bg-[#12160e] border-white/12 text-white'
          }`}
        >
          <p className="text-sm font-semibold">
            {openVacanciesCount === 0
              ? 'Belum ada lowongan kerja yang dibuka'
              : 'Tidak ada lowongan yang sesuai dengan filter saat ini'}
          </p>
          <p className="text-xs text-white/65 max-w-md mx-auto">
            {openVacanciesCount === 0
              ? 'Lowongan akan tampil di daftar ini setelah dipublikasikan oleh tim HRD.'
              : 'Ubah kata kunci pencarian atau tampilkan kembali seluruh kategori lowongan.'}
          </p>
          {(priorityFilter !== 'all' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={onResetFilters}
              className={`inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                isLight
                  ? 'bg-[#4D6080] hover:bg-[#3d4e69] border-[#4D6080] text-white'
                  : 'bg-white/10 hover:bg-white/16 border-white/20 text-white'
              }`}
            >
              Tampilkan Semua Lowongan
            </button>
          )}
        </div>
      ) : (
        <div className="jobs-grid">
          {gridJobs.map((job) => (
            <JobCatalogCard
              key={job.id}
              job={job}
              isApplied={appliedJobIds.has(String(job.id))}
              isBookmarked={bookmarkedJobIds.has(String(job.id))}
              isHrd={isHrd}
              isLight={isLight}
              onToggleBookmark={onToggleBookmark}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default JobsCatalogGrid;

