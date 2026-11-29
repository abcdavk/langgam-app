import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";

export type Song = {
  id: string;
  title: string;
  notes?: string;
  isCustom?: boolean;
};

type SongMutationResult =
  | { ok: true; song: Song }
  | { ok: false; error: string };

type SongsContextValue = {
  songs: Song[];
  featuredSongs: Song[];
  getSongById: (id: string) => Song | undefined;
  addSong: (rawTitle: string) => SongMutationResult;
  updateSong: (id: string, rawTitle: string) => SongMutationResult;
  deleteSong: (id: string) => void;
};

export const ALPHABET = Array.from({ length: 26 }, (_, index) =>
  String.fromCharCode(65 + index),
);

const initialFeaturedSongs: Song[] = [
  { id: "featured-1", title: "Judul lagu 1" },
  { id: "featured-2", title: "Judul lagu 2" },
  { id: "featured-3", title: "Judul lagu 3" },
];

const initialSongs: Song[] = ALPHABET.map((letter) => ({
  id: `song-${letter}`,
  title: letter,
}));

const SongsContext = createContext<SongsContextValue | null>(null);

function normalizeTitle(rawTitle: string) {
  return rawTitle.trim().replace(/\s+/g, " ");
}

export function SongsProvider({ children }: PropsWithChildren) {
  const [songs, setSongs] = useState<Song[]>(initialSongs);

  function validateTitle(rawTitle: string, excludeId?: string) {
    const title = normalizeTitle(rawTitle);
    if (!title) {
      return { ok: false as const, error: "Judul lagu tidak boleh kosong." };
    }

    const normalized = title.toLocaleLowerCase();
    const isDuplicate = songs.some(
      (song) =>
        song.id !== excludeId &&
        song.title.trim().toLocaleLowerCase() === normalized,
    );
    if (isDuplicate) {
      return { ok: false as const, error: "Judul lagu sudah ada di daftar." };
    }

    return { ok: true as const, title };
  }

  function addSong(rawTitle: string): SongMutationResult {
    const validation = validateTitle(rawTitle);
    if (!validation.ok) {
      return validation;
    }

    const newSong: Song = {
      id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: validation.title,
      isCustom: true,
    };

    setSongs((prev) => [newSong, ...prev]);
    return { ok: true, song: newSong };
  }

  function updateSong(id: string, rawTitle: string): SongMutationResult {
    const existing = songs.find((song) => song.id === id);
    if (!existing) {
      return { ok: false, error: "Lagu tidak ditemukan." };
    }

    const validation = validateTitle(rawTitle, id);
    if (!validation.ok) {
      return validation;
    }

    const updatedSong: Song = { ...existing, title: validation.title };
    setSongs((prev) =>
      prev.map((song) => (song.id === id ? updatedSong : song)),
    );
    return { ok: true, song: updatedSong };
  }

  function deleteSong(id: string) {
    setSongs((prev) => prev.filter((song) => song.id !== id));
  }

  function getSongById(id: string) {
    return (
      songs.find((song) => song.id === id) ??
      initialFeaturedSongs.find((song) => song.id === id)
    );
  }

  return (
    <SongsContext.Provider
      value={{
        songs,
        featuredSongs: initialFeaturedSongs,
        getSongById,
        addSong,
        updateSong,
        deleteSong,
      }}
    >
      {children}
    </SongsContext.Provider>
  );
}

export function useSongs() {
  const context = useContext(SongsContext);
  if (!context) {
    throw new Error("useSongs must be used within a SongsProvider");
  }
  return context;
}
