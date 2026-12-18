import { isPlainObject, readStorageJson, writeStorageJson } from "../utils/storage";

export const AI_CHATS_STORAGE_KEY = "moi_fresh_ai_chats_v1";

// Kunci identitas penyimpanan per user (id → email → name → 'guest').
export function getChatUserKey(user) {
  const raw = user?.id ?? user?._id ?? user?.email ?? user?.name ?? "";
  const clean = String(raw).trim().toLowerCase();
  return clean || "guest";
}

function loadChatStore() {
  return readStorageJson(AI_CHATS_STORAGE_KEY, {}, isPlainObject);
}

function saveChatStore(store) {
  writeStorageJson(AI_CHATS_STORAGE_KEY, store);
}

// Ambil daftar percakapan milik user, terbaru (updatedAt) di atas.
export function loadConversations(user) {
  const list = loadChatStore()[getChatUserKey(user)];
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (item) =>
        item && typeof item === "object" && Array.isArray(item.messages),
    )
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

// Simpan seluruh daftar percakapan milik user.
export function saveConversations(user, conversations) {
  const store = loadChatStore();
  store[getChatUserKey(user)] = Array.isArray(conversations)
    ? conversations
    : [];
  saveChatStore(store);
}

// Tambah/perbarui satu percakapan (berdasarkan id), lalu kembalikan daftar
// terbaru yang sudah terurut.
export function upsertConversation(user, conversation) {
  const list = loadConversations(user);
  const idx = list.findIndex((item) => item.id === conversation.id);
  if (idx === -1) {
    list.unshift({ createdAt: conversation.updatedAt, ...conversation });
  } else {
    list[idx] = { ...list[idx], ...conversation };
  }
  list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  saveConversations(user, list);
  return list;
}

// Hapus satu percakapan milik user, lalu kembalikan daftar terbaru.
export function deleteConversation(user, conversationId) {
  const list = loadConversations(user).filter(
    (item) => item.id !== conversationId,
  );
  saveConversations(user, list);
  return list;
}

// Judul ringkas diambil dari pesan pertama user (maks. 40 karakter).
export function buildConversationTitle(text) {
  const clean = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "Percakapan baru";
  return clean.length > 40 ? `${clean.slice(0, 40).trim()}…` : clean;
}
