import { motion } from 'framer-motion';
import { FiUser } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

import photoFirzatullah from '../assets/images/team/firzatullah-tri-ardana.jpg';
import photoSahrul from '../assets/images/team/muhammad-sahrul-ramadhan.jpg';
import photoKevin from '../assets/images/team/muhammad-kevin-alvarel.jpg';
import photoNabila from '../assets/images/team/nabila-carrissa-dewi.jpg';
import photoSausan from '../assets/images/team/muhammad-sausan-syafiq.jpg';
import photoMufid from '../assets/images/team/muhammad-mufid-ihsan.jpg';

// Foto anggota tim bersifat permanen (di-bundle langsung lewat static import di bawah).
// Untuk mengganti foto, ganti file gambar di `src/assets/images/team/` atau ubah import `photo` di array ini.
const TEAM_MEMBERS = [
  {
    id: 'fs331b6y0632',
    name: 'Firzatullah Tri Ardana',
    learningPath: 'AI Full-Stack Developer',
    role: 'Member',
    photo: photoFirzatullah,
  },
  {
    id: 'fs716b6y1284',
    name: 'Muhammad Sahrul Ramadhan',
    learningPath: 'AI Full-Stack Developer',
    role: 'Member',
    photo: photoSahrul,
  },
  {
    id: 'ds716b6y1196',
    name: 'Muhammad Kevin Alvarel',
    learningPath: 'Data Science Specialist',
    role: 'Leader',
    photo: photoKevin,
  },
  {
    id: 'ds748b6x1943',
    name: 'Nabila Carrissa Dewi',
    learningPath: 'Data Science Specialist',
    role: 'Member',
    photo: photoNabila,
  },
  {
    id: 'ae716b6y1265',
    name: 'Muhammad Sausan Syafiq',
    learningPath: 'Next-Gen AI Engineer',
    role: 'Member',
    photo: photoSausan,
  },
  {
    id: 'ae265b6y1203',
    name: 'Muhammad Mufid Ihsan',
    learningPath: 'Next-Gen AI Engineer',
    role: 'Member',
    photo: photoMufid,
  },
];

function TeamMemberCard({ member, index, isLight }) {
  const isLeader = member.role === 'Leader';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className={`relative rounded-2xl p-6 flex flex-col items-center text-center backdrop-blur-md border transition-all duration-300 ${
        isLeader
          ? isLight
            ? 'border-[#F4721E]/60 shadow-[0_14px_34px_rgba(244,114,30,0.18)]'
            : 'bg-white/[0.06] border-[#e88a2e]/50 shadow-[0_0_28px_rgba(232,138,46,0.16)]'
          : isLight
            ? 'bg-white/[0.03] border-white/10 shadow-[0_12px_28px_rgba(77,96,128,0.1)] hover:border-white/25'
            : 'bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.05]'
      }`}
      style={
        isLeader && isLight
          ? {
              background:
                'linear-gradient(145deg, rgba(253, 249, 244, 0.96) 0%, rgba(252, 233, 214, 0.9) 100%)',
            }
          : undefined
      }
    >
      {/* Role Pill */}
      <span
        className={`mb-4 px-3 py-0.5 rounded-full text-[10.5px] font-semibold tracking-wide ${
          isLeader
            ? 'bg-[#e88a2e] text-white'
            : isLight
              ? 'bg-[#4D6080]/12 text-[#4D6080]'
              : 'bg-white/[0.07] text-white/65'
        }`}
      >
        {member.role}
      </span>

      {/* Permanent Static Avatar (tidak dapat diubah dari UI) */}
      <div
        className={`mb-4 w-24 h-24 rounded-full overflow-hidden flex items-center justify-center border-2 select-none ${
          isLeader
            ? isLight
              ? 'border-[#F4721E] bg-gradient-to-br from-[#FDE2CC] to-[#E9D9CA]'
              : 'border-[#ef9c44] bg-gradient-to-br from-[#e88a2e]/30 to-[#3a200a]'
            : isLight
              ? 'border-[#4D6080]/30 bg-gradient-to-br from-[#EFE3D7] to-[#DCE4EE]'
              : 'border-white/20 bg-gradient-to-br from-[#e88a2e]/20 to-[#1a1f14]'
        }`}
      >
        {member.photo ? (
          <img
            src={member.photo}
            alt={member.name}
            draggable={false}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <FiUser size={34} className="text-white/75" />
        )}
      </div>

      {/* Member Info */}
      <h3 className="text-sm sm:text-base font-semibold text-white leading-snug mb-1">
        {member.name}
      </h3>
      <p className="text-xs font-medium text-[#ef9c44] mb-1.5">
        {member.learningPath}
      </p>
      <span className="text-[11px] font-mono text-white/40 tracking-wider">
        {member.id}
      </span>
    </motion.div>
  );
}

function TeamSection() {
  const { isLight } = useTheme();
  return (
    <section
      id="tentang-kami"
      className="relative py-20 px-6 sm:px-10 lg:px-14 bg-gradient-to-b from-[#070805] via-[#0b0e08] to-[#060704] border-t border-white/[0.06]"
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-white">
            Tim Kami
          </h2>
          <p className="text-sm text-white/60 mt-1.5">Anggota Kelompok</p>
          <p className="text-base sm:text-lg font-semibold text-[#ef9c44] mt-4">
            Intelligence Creation Team
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TEAM_MEMBERS.map((member, idx) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              index={idx}
              isLight={isLight}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default TeamSection;
