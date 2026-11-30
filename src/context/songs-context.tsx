import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import bundledSongFile from "../../langgam.json";

import { readStoredSongs, writeStoredSongs } from "@/services/song-storage";

export type Song = {
  id: string;
  title: string;
  notes?: string;
  lyrics?: string;
  chords?: ChordPlacement[];
  isCustom?: boolean;
  createdAt?: string;
  lastSelectedAt?: string;
};

export type ChordPlacement = {
  position: number;
  name: string;
};

export type SongContent = {
  lyrics: string;
  chords: ChordPlacement[];
};

type SongMutationResult =
  | { ok: true; song: Song }
  | { ok: false; error: string };

type SongStorageResult = { ok: true } | { ok: false; error: string };

type SongsContextValue = {
  songs: Song[];
  isLoading: boolean;
  storageError: string | null;
  getSongById: (id: string) => Song | undefined;
  markSongSelected: (id: string) => Promise<SongStorageResult>;
  addSong: (
    rawTitle: string,
    content?: SongContent,
  ) => Promise<SongMutationResult>;
  updateSong: (
    id: string,
    rawTitle: string,
    content?: SongContent,
  ) => Promise<SongMutationResult>;
  deleteSong: (id: string) => Promise<SongStorageResult>;
  replaceSongs: (songs: Song[]) => Promise<SongStorageResult>;
};

export const ALPHABET = Array.from({ length: 26 }, (_, index) =>
  String.fromCharCode(65 + index),
);

const initialSongs: Song[] = bundledSongFile.songs.map((song) => ({
  ...song,
  isCustom: false,
}));

const SongsContext = createContext<SongsContextValue | null>(null);

function normalizeTitle(rawTitle: string) {
  return rawTitle.trim().replace(/\s+/g, " ");
}

function migrateLegacyAlphabetSongs(songs: Song[]) {
  const remainingSongs = songs.filter(
    (song) => !/^song-[A-Z]$/.test(song.id) || song.isCustom,
  );
  if (remainingSongs.length === songs.length) {
    return songs;
  }

  const existingIds = new Set(remainingSongs.map((song) => song.id));
  const existingTitles = new Set(
    remainingSongs.map((song) => normalizeTitle(song.title).toLocaleLowerCase()),
  );
  const missingBundledSongs = initialSongs.filter(
    (song) =>
      !existingIds.has(song.id) &&
      !existingTitles.has(normalizeTitle(song.title).toLocaleLowerCase()),
  );

  return [...missingBundledSongs, ...remainingSongs];
}

function getStorageError(action: string, error: unknown) {
  const detail = error instanceof Error ? error.message : String(error);
  return `${action}: ${detail}`;
}

export function SongsProvider({ children }: PropsWithChildren) {
  const [songs, setSongs] = useState<Song[]>(initialSongs);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const songsRef = useRef(songs);
  const loadingRef = useRef(true);
  const loadFailedRef = useRef(false);
  const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    async function hydrateSongs() {
      try {
        const storedSongs = await readStoredSongs();
        if (!cancelled) {
          const nextSongs =
            storedSongs === null
              ? initialSongs
              : migrateLegacyAlphabetSongs(storedSongs);
          songsRef.current = nextSongs;
          setSongs(nextSongs);
          if (storedSongs !== null && nextSongs !== storedSongs) {
            await writeStoredSongs(nextSongs);
            if (cancelled) {
              return;
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          loadFailedRef.current = true;
          setStorageError(getStorageError("Tidak dapat memuat file lagu", error));
        }
      } finally {
        if (!cancelled) {
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    }

    void hydrateSongs();
    return () => {
      cancelled = true;
    };
  }, []);

  const enqueueMutation = useCallback(function enqueueMutation<T>(
    operation: () => Promise<T>,
  ) {
    const result = mutationQueueRef.current.then(operation);
    mutationQueueRef.current = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }, []);

  const persistSongs = useCallback(
    async (nextSongs: Song[]): Promise<SongStorageResult> => {
      try {
        await writeStoredSongs(nextSongs);
        songsRef.current = nextSongs;
        setSongs(nextSongs);
        setStorageError(null);
        loadFailedRef.current = false;
        return { ok: true };
      } catch (error) {
        const message = getStorageError("Tidak dapat menyimpan file lagu", error);
        setStorageError(message);
        return { ok: false, error: message };
      }
    },
    [],
  );

  function validateTitle(rawTitle: string, excludeId?: string) {
    const title = normalizeTitle(rawTitle);
    if (!title) {
      return { ok: false as const, error: "Judul lagu tidak boleh kosong." };
    }

    const normalized = title.toLocaleLowerCase();
    const isDuplicate = songsRef.current.some(
      (song) =>
        song.id !== excludeId &&
        song.title.trim().toLocaleLowerCase() === normalized,
    );
    if (isDuplicate) {
      return { ok: false as const, error: "Judul lagu sudah ada di daftar." };
    }

    return { ok: true as const, title };
  }

  function addSong(
    rawTitle: string,
    content?: SongContent,
  ): Promise<SongMutationResult> {
    return enqueueMutation(async () => {
      if (loadingRef.current || loadFailedRef.current) {
        return {
          ok: false,
          error: "Penyimpanan lagu belum siap. Impor file JSON untuk memulihkan data.",
        };
      }

      const validation = validateTitle(rawTitle);
      if (!validation.ok) {
        return validation;
      }

      const newSong: Song = {
        id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: validation.title,
        createdAt: new Date().toISOString(),
        ...(content && {
          lyrics: content.lyrics,
          chords: [...content.chords],
        }),
        isCustom: true,
      };
      const result = await persistSongs([newSong, ...songsRef.current]);
      return result.ok ? { ok: true, song: newSong } : result;
    });
  }

  function updateSong(
    id: string,
    rawTitle: string,
    content?: SongContent,
  ): Promise<SongMutationResult> {
    return enqueueMutation(async () => {
      if (loadingRef.current || loadFailedRef.current) {
        return {
          ok: false,
          error: "Penyimpanan lagu belum siap. Impor file JSON untuk memulihkan data.",
        };
      }

      const existing = songsRef.current.find((song) => song.id === id);
      if (!existing) {
        return { ok: false, error: "Lagu tidak ditemukan." };
      }

      const validation = validateTitle(rawTitle, id);
      if (!validation.ok) {
        return validation;
      }

      const updatedSong: Song = {
        ...existing,
        title: validation.title,
        ...(content && {
          lyrics: content.lyrics,
          chords: [...content.chords],
        }),
      };
      const result = await persistSongs(
        songsRef.current.map((song) => (song.id === id ? updatedSong : song)),
      );
      return result.ok ? { ok: true, song: updatedSong } : result;
    });
  }

  function deleteSong(id: string) {
    return enqueueMutation(async () => {
      if (loadingRef.current || loadFailedRef.current) {
        return {
          ok: false,
          error: "Penyimpanan lagu belum siap. Impor file JSON untuk memulihkan data.",
        };
      }
      return persistSongs(songsRef.current.filter((song) => song.id !== id));
    });
  }

  function replaceSongs(nextSongs: Song[]) {
    return enqueueMutation(async () => {
      if (loadingRef.current) {
        return { ok: false, error: "Tunggu hingga file lagu selesai dimuat." };
      }
      return persistSongs(nextSongs);
    });
  }

  function getSongById(id: string) {
    return songsRef.current.find((song) => song.id === id);
  }

  const markSongSelected = useCallback((id: string) => {
    return enqueueMutation(async () => {
      if (loadingRef.current || loadFailedRef.current) {
        return {
          ok: false,
          error: "Penyimpanan lagu belum siap. Impor file JSON untuk memulihkan data.",
        };
      }

      const song = songsRef.current.find((item) => item.id === id);
      if (!song) {
        return { ok: false, error: "Lagu tidak ditemukan." };
      }

      return persistSongs(
        songsRef.current.map((item) =>
          item.id === id
            ? { ...item, lastSelectedAt: new Date().toISOString() }
            : item,
        ),
      );
    });
  }, [enqueueMutation, persistSongs]);

  return (
    <SongsContext.Provider
      value={{
        songs,
        isLoading,
        storageError,
        getSongById,
        markSongSelected,
        addSong,
        updateSong,
        deleteSong,
        replaceSongs,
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
