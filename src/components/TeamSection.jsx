import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiUser } from 'react-icons/fi';

const STORAGE_KEY = 'moi_fresh_team_photos_v1';

const TEAM_MEMBERS = [
  {
    id: 'fs331b6y0632',
    name: 'Firzatullah Tri Ardana',
    learningPath: 'AI Full-Stack Developer',
    role: 'Member',
  },
  {
    id: 'fs716b6y1284',
    name: 'Muhammad Sahrul Ramadhan',
    learningPath: 'AI Full-Stack Developer',
    role: 'Member',
  },
  {
    id: 'ds716b6y1196',
    name: 'Muhammad Kevin Alvarel',
    learningPath: 'Data Science Specialist',
    role: 'Leader',
  },
  {
    id: 'ds748b6x1943',
    name: 'Nabila Carrissa Dewi',
    learningPath: 'Data Science Specialist',
    role: 'Member',
  },
  {
    id: 'ae716b6y1265',
    name: 'Muhammad Sausan Syafiq',
    learningPath: 'Next-Gen AI Engineer',
    role: 'Member',
  },
  {
    id: 'ae265b6y1203',
    name: 'Muhammad Mufid Ihsan',
    learningPath: 'Next-Gen AI Engineer',
    role: 'Member',
  },
];

function loadSavedPhotos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function TeamMemberCard({ member, photoUrl, onPhotoChange, index }) {
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPhotoChange(member.id, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const isLeader = member.role === 'Leader';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className={`relative rounded-2xl p-6 flex flex-col items-center text-center backdrop-blur-md border transition-all duration-300 ${
        isLeader
          ? 'bg-white/[0.06] border-[#e88a2e]/50 shadow-[0_0_28px_rgba(232,138,46,0.12)]'
          : 'bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.05]'
      }`}
    >
      {/* Role Pill */}
      <span
        className={`mb-4 px-3 py-0.5 rounded-full text-[10.5px] font-semibold tracking-wide ${
          isLeader
            ? 'bg-[#e88a2e] text-white'
            : 'bg-white/[0.07] text-white/65'
        }`}
      >
        {member.role}
      </span>

      {/* Clickable Avatar with Upload Badge */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        title={`Upload foto ${member.name}`}
        className="relative group mb-4 cursor-pointer focus:outline-none"
      >
        <div
          className={`w-24 h-24 rounded-full overflow-hidden flex items-center justify-center border-2 transition-transform duration-300 group-hover:scale-105 ${
            isLeader
              ? 'border-[#ef9c44] bg-gradient-to-br from-[#e88a2e]/30 to-[#3a200a]'
              : 'border-white/20 bg-gradient-to-br from-[#e88a2e]/20 to-[#1a1f14]'
          }`}
        >
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={member.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <FiUser size={34} className="text-white/75" />
          )}
        </div>

        <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#e88a2e] group-hover:bg-[#f2983e] text-white flex items-center justify-center shadow-lg border-2 border-[#0e120a] transition-colors">
          <FiCamera size={13} />
        </span>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </button>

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
  const [photos, setPhotos] = useState(loadSavedPhotos);

  const handlePhotoChange = (id, dataUrl) => {
    setPhotos((prev) => {
      const next = { ...prev, [id]: dataUrl };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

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
          <p className="inline-flex items-center gap-1.5 text-xs text-white/50 mt-1.5">
            <FiCamera size={13} />
            Klik foto untuk mengupload gambar anggota tim
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TEAM_MEMBERS.map((member, idx) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              photoUrl={photos[member.id]}
              onPhotoChange={handlePhotoChange}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default TeamSection;
