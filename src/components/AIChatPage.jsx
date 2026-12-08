import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiSearch,
  FiSettings,
  FiSend,
  FiArrowLeft,
  FiMessageSquare,
  FiClock,
  FiStar,
  FiUser,
  FiZap,
} from 'react-icons/fi';

/* ─── Canned AI responses ─────────────────────────────────── */
const aiResponses = {
  default: [
    'Halo! Saya MOI AI, asisten cerdas dari MOI Fresh. Ada yang bisa saya bantu hari ini?',
    'Terima kasih sudah bertanya! Saya siap membantu kamu dengan informasi seputar MOI Fresh.',
    'Pertanyaan yang bagus! Saya akan coba bantu sebaik mungkin. 😊',
  ],
  menu: `🥗 **Menu MOI Fresh tersedia saat ini:**

**Salad MOI** — Salad buah segar dengan saus rumahan khas MOI. Menyegarkan, mengenyangkan, harga terjangkau.

**Hola Jus** — Jus dan smoothies dari buah asli pilihan. Segar, dingin, tanpa pengawet.

**Kopi Buah** — Perpaduan unik kopi + buah asli. Ringan, berbeda, cocok untuk Gen Z!

**EATFIT** — Makanan hangat harian dengan informasi kalori transparan. Porsi seimbang setiap hari.

Semua tersedia di outlet-outlet MOI Fresh Semarang. Mau tahu lebih lanjut tentang salah satunya?`,

  kalori: `📊 **Informasi Kalori MOI Fresh (estimasi per porsi):**

| Menu | Kalori | Protein | Karbohidrat |
|---|---|---|---|
| Salad MOI | ~180 kkal | 4g | 28g |
| Hola Jus (350ml) | ~140 kkal | 2g | 32g |
| Kopi Buah | ~120 kkal | 1g | 22g |
| EATFIT (menu harian) | ~380–520 kkal | 20g | 55g |

EATFIT menampilkan info kalori secara transparan di setiap menu. Cocok untuk kamu yang sedang menjaga pola makan! 💪`,

  lowongan: `💼 **Lowongan Kerja MOI Fresh:**

PT Tangga Hijau Kreasi membuka kesempatan bergabung bersama kami!

📍 **Lokasi:** Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah
⏰ **Tipe:** Full Time

**Posisi tersedia:**
- Tim Produksi Salad MOI
- Barista Hola Jus
- Barista Kopi Buah
- Tim Dapur EATFIT

Untuk melamar, kamu bisa masuk ke halaman **Dashboard → Portal Lowongan Kerja** dan klik posisi yang kamu minati. Semangat! 🚀`,

  tentang: `🌱 **Tentang MOI Fresh:**

MOI Fresh adalah rumah pilihan makan dan minum harian yang lebih baik.

🏪 **100+ outlet** di Indonesia
💡 Dimulai dari modal **Rp 3 juta** semasa kuliah
🤝 Didirikan dengan keyakinan sederhana: pilihan makan sehat harus bisa terasa dekat, enak, dan mudah dijalankan.

**Brand Ekosistem MOI Fresh:**
🥗 Salad MOI · 🍹 Hola Jus · ☕ Kopi Buah · 🍱 EATFIT

MOI Fresh terus berkembang dan membuka kesempatan bagi siapapun yang ingin bergabung sebagai mitra atau tim kami!`,

  harga: `💰 **Estimasi Harga Menu MOI Fresh:**

🥗 **Salad MOI** — mulai dari Rp 15.000
🍹 **Hola Jus** — mulai dari Rp 12.000
☕ **Kopi Buah** — mulai dari Rp 18.000
🍱 **EATFIT** — mulai dari Rp 25.000

Harga dapat berbeda tergantung outlet dan pilihan menu. Terjangkau untuk pilihan harian yang lebih sehat! 🌿`,
};

function getAIReply(text) {
  const lower = text.toLowerCase();
  if (lower.includes('menu') || lower.includes('produk') || lower.includes('tersedia'))
    return aiResponses.menu;
  if (lower.includes('kalori') || lower.includes('kkal') || lower.includes('nutrisi') || lower.includes('gizi'))
    return aiResponses.kalori;
  if (lower.includes('lowongan') || lower.includes('kerja') || lower.includes('lamar') || lower.includes('karir'))
    return aiResponses.lowongan;
  if (lower.includes('tentang') || lower.includes('moi fresh') || lower.includes('sejarah') || lower.includes('brand'))
    return aiResponses.tentang;
  if (lower.includes('harga') || lower.includes('berapa') || lower.includes('murah') || lower.includes('mahal'))
    return aiResponses.harga;
  const idx = Math.floor(Math.random() * aiResponses.default.length);
  return aiResponses.default[idx];
}

/* ─── Suggestion Chips ────────────────────────────────────── */
const suggestions = [
  { icon: '🥗', label: 'Menu apa yang tersedia?' },
  { icon: '🔥', label: 'Berapa kalori Hola Jus?' },
  { icon: '💼', label: 'Lowongan kerja MOI Fresh' },
  { icon: '🌱', label: 'Tentang MOI Fresh' },
  { icon: '💰', label: 'Harga menu MOI Fresh' },
  { icon: '☕', label: 'Apa itu Kopi Buah?' },
];

/* ─── Sidebar history (mock) ──────────────────────────────── */
const mockHistory = [
  { id: 1, label: 'Tambah halaman AI chatbot', icon: FiStar, group: 'recent' },
  { id: 2, label: 'Auth: gak bisa masuk tanpa daftar', icon: FiMessageSquare, group: 'recent' },
  { id: 3, label: 'Tambah section Tentang MOI', icon: FiMessageSquare, group: 'recent' },
  { id: 4, label: 'Background sesuaikan tema website', icon: FiMessageSquare, group: 'recent' },
];

const mockHistoryOlder = [
  { id: 5, label: 'Form lamaran tanpa animasi glass', icon: FiClock },
  { id: 6, label: 'Halaman detail & apply lowongan', icon: FiClock },
  { id: 7, label: 'Portal Lowongan Kerja dashboard', icon: FiClock },
  { id: 8, label: 'Pindah tombol ke bawah kiri', icon: FiClock },
];

/* ─── Message renderer (simple markdown-ish) ─────────────── */
function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  const lines = msg.text.split('\n');

  const renderLine = (line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <p key={i} className="font-bold text-white/95 my-1">{line.slice(2, -2)}</p>;
    }
    // Bold inline
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((part, j) =>
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={j} className="text-[#e88a2e]">{part.slice(2, -2)}</strong>
        : part
    );
    if (line.startsWith('|')) {
      return <p key={i} className="font-mono text-xs text-white/70 my-0.5">{line}</p>;
    }
    if (line.startsWith('🥗') || line.startsWith('🍹') || line.startsWith('☕') || line.startsWith('🍱') || line.startsWith('📍') || line.startsWith('⏰') || line.startsWith('🏪') || line.startsWith('💡') || line.startsWith('🤝') || line.startsWith('💰')) {
      return <p key={i} className="my-1">{rendered}</p>;
    }
    if (line.startsWith('- ')) {
      return <li key={i} className="ml-4 my-0.5 text-white/85">{rendered.join ? rendered : rendered}</li>;
    }
    if (line === '') return <br key={i} />;
    return <p key={i} className="my-0.5 text-white/90">{rendered}</p>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center mr-2.5 mt-0.5 flex-shrink-0">
          <FiZap size={13} className="text-white" />
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-gradient-to-br from-[#e88a2e]/80 to-[#c97020]/80 text-white rounded-br-sm backdrop-blur-sm border border-[#e88a2e]/30'
            : 'bg-white/[0.07] border border-white/[0.1] backdrop-blur-sm text-white/90 rounded-bl-sm'
        }`}
      >
        <div className="space-y-0">{lines.map(renderLine)}</div>
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center ml-2.5 mt-0.5 flex-shrink-0">
          <FiUser size={13} className="text-white/80" />
        </div>
      )}
    </motion.div>
  );
}

/* ─── Typing indicator ────────────────────────────────────── */
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex justify-start mb-4"
    >
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center mr-2.5 flex-shrink-0">
        <FiZap size={13} className="text-white" />
      </div>
      <div className="bg-white/[0.07] border border-white/[0.1] backdrop-blur-sm px-5 py-3.5 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 rounded-full bg-[#6fb34c]/70"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.22 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Main AIChatPage ─────────────────────────────────────── */
function AIChatPage({ onClose, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeHistory, setActiveHistory] = useState(null);
  const [chatStarted, setChatStarted] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) return;
      setInput('');
      setChatStarted(true);
      setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: trimmed }]);
      setIsTyping(true);
      setTimeout(() => {
        const reply = getAIReply(trimmed);
        setIsTyping(false);
        setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'ai', text: reply }]);
      }, 900 + Math.random() * 600);
    },
    [isTyping]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setChatStarted(false);
    setActiveHistory(null);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div
      className="relative w-full h-screen flex overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse 80% 60% at 20% 80%, rgba(34,64,22,0.45) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 80% 20%, rgba(102,56,18,0.4) 0%, transparent 65%), #080b06',
      }}
    >
      {/* ── Sidebar ───────────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="w-[240px] flex-shrink-0 h-full flex flex-col"
            style={{
              background: 'rgba(10,14,8,0.65)',
              backdropFilter: 'blur(28px)',
              borderRight: '1px solid rgba(255,255,255,0.07)',
            }}
          >
            {/* Sidebar top */}
            <div className="p-4 flex flex-col gap-3">
              {/* Brand */}
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center">
                  <FiZap size={12} className="text-white" />
                </div>
                <span className="text-sm font-bold text-white/90 tracking-tight">
                  MOI <span style={{ color: '#e88a2e' }}>AI</span>
                </span>
              </div>

              {/* New Chat */}
              <button
                type="button"
                onClick={handleNewChat}
                className="btn-orange w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer justify-center"
              >
                <FiPlus size={16} />
                Chat Baru
              </button>

              {/* Search */}
              <button
                type="button"
                className="btn-glass w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-white/70 hover:text-white cursor-pointer"
              >
                <FiSearch size={15} />
                Cari percakapan
              </button>
            </div>

            {/* Divider */}
            <div className="mx-4 border-t border-white/[0.07]" />

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-1">
              <p className="text-[10px] font-semibold text-white/35 uppercase tracking-widest px-2 mb-1">
                Riwayat
              </p>
              {mockHistory.map((item) => {
                const Icon = item.icon;
                const isStar = Icon === FiStar;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveHistory(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs text-white/70 hover:text-white hover:bg-white/[0.07] transition-all duration-200 cursor-pointer ${
                      activeHistory === item.id ? 'bg-white/[0.09] text-white' : ''
                    }`}
                  >
                    <Icon size={13} className={`flex-shrink-0 ${isStar ? 'text-[#e88a2e]/70' : 'text-white/40'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              {/* Older divider */}
              <div className="mt-2 mx-2 border-t border-white/[0.05]" />
              <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest px-2 mt-2 mb-1">
                Sebelumnya
              </p>
              {mockHistoryOlder.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveHistory(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs text-white/50 hover:text-white hover:bg-white/[0.06] transition-all duration-200 cursor-pointer ${
                      activeHistory === item.id ? 'bg-white/[0.08] text-white/80' : ''
                    }`}
                  >
                    <Icon size={12} className="flex-shrink-0 text-white/30" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sidebar Bottom */}
            <div className="mx-4 border-t border-white/[0.07]" />
            <div className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center flex-shrink-0">
                <FiUser size={14} className="text-white" />
              </div>
              <span className="flex-1 text-xs text-white/70 truncate">
                {user?.name ?? 'Tamu MOI'}
              </span>
              <button
                type="button"
                className="text-white/40 hover:text-white transition-colors cursor-pointer"
                title="Pengaturan"
              >
                <FiSettings size={15} />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Area ─────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <div
          className="flex items-center gap-3 px-5 py-3.5 border-b border-white/[0.07]"
          style={{ background: 'rgba(10,14,8,0.4)', backdropFilter: 'blur(20px)' }}
        >
          {!sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="btn-glass p-2 rounded-full text-white/70 hover:text-white cursor-pointer"
            >
              <FiMessageSquare size={15} />
            </button>
          )}
          {sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="btn-glass p-2 rounded-full text-white/70 hover:text-white cursor-pointer"
              title="Tutup sidebar"
            >
              <FiArrowLeft size={15} />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center">
              <FiZap size={10} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-white/90">MOI AI</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/30 text-[#6fb34c] font-medium">
              Beta
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-glass px-3.5 py-1.5 rounded-full text-xs text-white/80 hover:text-white cursor-pointer flex items-center gap-1.5"
            >
              <FiArrowLeft size={12} />
              Beranda
            </button>
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 lg:px-16 xl:px-24 py-6">
          {!chatStarted ? (
            /* Welcome screen */
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center min-h-[55vh] text-center"
            >
              {/* Glowing orb */}
              <div className="relative mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center shadow-[0_0_60px_rgba(111,179,76,0.4)]">
                  <FiZap size={36} className="text-white" />
                </div>
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#6fb34c]/30 to-[#e88a2e]/30 blur-xl scale-150 animate-pulse" />
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 leading-tight">
                Sebaiknya kita mulai
                <br />
                <span className="bg-gradient-to-r from-[#6fb34c] to-[#e88a2e] bg-clip-text text-transparent">
                  dari mana?
                </span>
              </h1>
              <p className="text-white/50 text-sm mb-10 max-w-sm">
                Tanya apa saja tentang MOI Fresh — menu, nutrisi, lowongan kerja, atau cerita di balik brand kami.
              </p>

              {/* Suggestion chips */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 w-full max-w-xl">
                {suggestions.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => sendMessage(s.label)}
                    className="btn-glass text-left px-4 py-3 rounded-2xl cursor-pointer group hover:border-[#e88a2e]/40 transition-all duration-200"
                  >
                    <span className="text-lg block mb-1">{s.icon}</span>
                    <span className="text-xs text-white/75 group-hover:text-white transition-colors leading-snug">
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            /* Messages */
            <div className="max-w-2xl mx-auto">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              <AnimatePresence>{isTyping && <TypingIndicator />}</AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div
          className="px-4 md:px-8 lg:px-16 xl:px-24 py-4"
          style={{ background: 'rgba(8,11,6,0.7)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="max-w-2xl mx-auto">
            <div
              className="flex items-end gap-2 px-3 py-2.5 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <button
                type="button"
                className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all cursor-pointer flex-shrink-0"
                title="Lampirkan"
              >
                <FiPlus size={18} />
              </button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Tanya MOI AI…"
                className="flex-1 bg-transparent text-sm text-white placeholder-white/35 resize-none outline-none py-1.5 max-h-32 leading-relaxed"
                style={{ scrollbarWidth: 'none' }}
              />
              <motion.button
                type="button"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping}
                whileHover={input.trim() && !isTyping ? { scale: 1.05 } : {}}
                whileTap={input.trim() && !isTyping ? { scale: 0.95 } : {}}
                className={`flex-shrink-0 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
                  input.trim() && !isTyping
                    ? 'bg-gradient-to-br from-[#e88a2e] to-[#c97020] text-white shadow-[0_4px_15px_rgba(232,138,46,0.4)]'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                }`}
              >
                <FiSend size={16} className={input.trim() && !isTyping ? 'translate-x-0.5 -translate-y-0.5' : ''} />
              </motion.button>
            </div>
            <p className="text-center text-[10px] text-white/25 mt-2">
              MOI AI dapat membuat kesalahan. Verifikasi info penting secara langsung.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIChatPage;
