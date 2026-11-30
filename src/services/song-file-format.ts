import type { ChordPlacement, Song } from "@/context/songs-context";

export type SongFile = {
  version: 1;
  songs: Song[];
};

export function serializeSongFile(songs: Song[]) {
  const file: SongFile = { version: 1, songs };
  return `${JSON.stringify(file, null, 2)}\n`;
}

export function parseSongFile(contents: string): Song[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error("File bukan JSON yang valid.");
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("version" in parsed) ||
    parsed.version !== 1 ||
    !("songs" in parsed) ||
    !Array.isArray(parsed.songs)
  ) {
    throw new Error("Format file lagu tidak didukung.");
  }

  const ids = new Set<string>();
  const titles = new Set<string>();
  const songs = parsed.songs.map((item, index): Song => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("id" in item) ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      !("title" in item) ||
      typeof item.title !== "string" ||
      !item.title.trim()
    ) {
      throw new Error(`Data lagu nomor ${index + 1} tidak valid.`);
    }

    const song = item as Record<string, unknown>;
    if (
      (song.notes !== undefined && typeof song.notes !== "string") ||
      (song.lyrics !== undefined && typeof song.lyrics !== "string") ||
      (song.isCustom !== undefined && typeof song.isCustom !== "boolean") ||
      (song.createdAt !== undefined &&
        (typeof song.createdAt !== "string" ||
          !Number.isFinite(Date.parse(song.createdAt)))) ||
      (song.lastSelectedAt !== undefined &&
        (typeof song.lastSelectedAt !== "string" ||
          !Number.isFinite(Date.parse(song.lastSelectedAt))))
    ) {
      throw new Error(
        `Data lagu "${item.title}" memiliki kolom yang tidak valid.`,
      );
    }

    const notes = song.notes;
    const lyrics = song.lyrics;
    const isCustom = song.isCustom;
    const createdAt = song.createdAt;
    const lastSelectedAt = song.lastSelectedAt;
    let chords: ChordPlacement[] | undefined;
    if (song.chords !== undefined) {
      if (!Array.isArray(song.chords)) {
        throw new Error(`Daftar kord untuk "${item.title}" tidak valid.`);
      }

      chords = song.chords.map((chord, chordIndex) => {
        if (
          typeof chord !== "object" ||
          chord === null ||
          !("position" in chord) ||
          typeof chord.position !== "number" ||
          !Number.isInteger(chord.position) ||
          chord.position < 0 ||
          !("name" in chord) ||
          typeof chord.name !== "string" ||
          !chord.name.trim()
        ) {
          throw new Error(
            `Kord nomor ${chordIndex + 1} pada "${item.title}" tidak valid.`,
          );
        }
        if (typeof lyrics === "string" && chord.position > lyrics.length) {
          throw new Error(
            `Posisi kord nomor ${chordIndex + 1} pada "${item.title}" melebihi panjang lirik.`,
          );
        }
        return { position: chord.position, name: chord.name.trim() };
      });
    }

    const id = item.id.trim();
    const title = item.title.trim().replace(/\s+/g, " ");
    const normalizedTitle = title.toLocaleLowerCase();
    if (ids.has(id) || titles.has(normalizedTitle)) {
      throw new Error(`ID atau judul lagu "${title}" terduplikasi.`);
    }
    ids.add(id);
    titles.add(normalizedTitle);

    return {
      id,
      title,
      ...(typeof notes === "string" && { notes }),
      ...(typeof lyrics === "string" && { lyrics }),
      ...(chords !== undefined && { chords }),
      ...(typeof isCustom === "boolean" && { isCustom }),
      ...(typeof createdAt === "string" && { createdAt }),
      ...(typeof lastSelectedAt === "string" && { lastSelectedAt }),
    };
  });

  return songs;
}
