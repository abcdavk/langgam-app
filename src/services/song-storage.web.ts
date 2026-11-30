import type { Song } from "@/context/songs-context";
import { parseSongFile, serializeSongFile } from "@/services/song-file-format";

const SONGS_STORAGE_KEY = "langgam-app:songs";

export async function readStoredSongs() {
  const contents = window.localStorage.getItem(SONGS_STORAGE_KEY);
  return contents === null ? null : parseSongFile(contents);
}

export async function writeStoredSongs(songs: Song[]) {
  window.localStorage.setItem(SONGS_STORAGE_KEY, serializeSongFile(songs));
}
