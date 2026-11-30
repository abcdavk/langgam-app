import * as DocumentPicker from "expo-document-picker";

import type { Song } from "@/context/songs-context";
import { parseSongFile, serializeSongFile } from "@/services/song-file-format";

export async function exportSongFile(songs: Song[]) {
  const blob = new Blob([serializeSongFile(songs)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "songs.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importSongFile() {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    base64: false,
  });
  if (result.canceled) {
    return null;
  }

  const file = result.assets[0].file;
  if (!file) {
    throw new Error("Browser tidak dapat membaca file yang dipilih.");
  }
  return parseSongFile(await file.text());
}
