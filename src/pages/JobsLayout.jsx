import { Outlet } from 'react-router-dom';
import { JobsProvider } from '../context/JobsContext';

// Layout bersama untuk seluruh rute /jobs/*. JobsProvider diletakkan di sini
// agar data lowongan & lamaran dibagikan antar halaman daftar, detail, dan form
// lamaran tanpa diambil ulang saat berpindah halaman.
function JobsLayout() {
  return (
    <JobsProvider>
      <Outlet />
    </JobsProvider>
  );
}

export default JobsLayout;
