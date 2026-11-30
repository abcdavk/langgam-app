import { Directory, File } from "expo-file-system";
import * as DocumentPicker from "expo-document-picker";

import type { Song } from "@/context/songs-context";
import { parseSongFile, serializeSongFile } from "@/services/song-file-format";

const SONGS_FILE_NAME = "songs.json";

export async function exportSongFile(songs: Song[]) {
  const directory = await Directory.pickDirectoryAsync();
  const file =
    directory
      .list()
      .find(
        (entry): entry is File =>
          entry instanceof File && entry.name === SONGS_FILE_NAME,
      ) ??
    directory.createFile(SONGS_FILE_NAME, "application/json");
  await file.write(serializeSongFile(songs));
}

export async function importSongFile() {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (result.canceled) {
    return null;
  }

  const file = new File(result.assets[0].uri);
  return parseSongFile(await file.text());
}
