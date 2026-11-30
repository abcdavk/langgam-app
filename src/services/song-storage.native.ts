import { File, Paths } from "expo-file-system";

import type { Song } from "@/context/songs-context";
import { parseSongFile, serializeSongFile } from "@/services/song-file-format";

const SONGS_FILE_NAME = "songs.json";

export async function readStoredSongs() {
  const file = new File(Paths.document, SONGS_FILE_NAME);
  if (!file.exists) {
    return null;
  }

  return parseSongFile(await file.text());
}

export async function writeStoredSongs(songs: Song[]) {
  const file = new File(Paths.document, SONGS_FILE_NAME);
  const temporaryFile = new File(Paths.document, `${SONGS_FILE_NAME}.tmp`);
  temporaryFile.create({ overwrite: true });
  await temporaryFile.write(serializeSongFile(songs));
  await temporaryFile.move(file, { overwrite: true });
}
