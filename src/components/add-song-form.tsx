import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ManualSongLyricsEditor } from "@/components/manual-song-lyrics-editor";
import { SongEntryMethods } from "@/components/song-entry-methods";
import { SongTitleField } from "@/components/song-title-field";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import {
  type ChordPlacement,
  type Song,
  useSongs,
} from "@/context/songs-context";

type AddSongFormProps = {
  initialSong?: Song | null;
  onSuccess?: (song: Song) => void;
  showHeading?: boolean;
};

/**
 * Form to add or edit a song title and its manually written chord sheet.
 */
export function AddSongForm({
  initialSong = null,
  onSuccess,
  showHeading = true,
}: AddSongFormProps) {
  const isEditMode = Boolean(initialSong);
  const [title, setTitle] = useState(initialSong?.title ?? "");
  const [lyrics, setLyrics] = useState(initialSong?.lyrics ?? "");
  const [chords, setChords] = useState<ChordPlacement[]>(
    initialSong?.chords ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { addSong, isLoading, updateSong } = useSongs();

  async function handleSubmit() {
    if (isLoading || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const content = { lyrics, chords };
      const result = initialSong
        ? await updateSong(initialSong.id, title, content)
        : await addSong(title, content);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (!isEditMode) {
        setTitle("");
        setLyrics("");
        setChords([]);
      }
      setError(null);
      onSuccess?.(result.song);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Lagu tidak dapat disimpan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={styles.formContainer}>
      <SongEntryMethods />

      {showHeading && (
        <View style={styles.heading}>
          <ThemedText type="default">
            {isEditMode ? "Edit lagu" : "Tambah judul lagu"}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Tulis lirik, lalu pilih posisi untuk memasukkan notasi.
          </ThemedText>
        </View>
      )}

      <SongTitleField
        title={title}
        onChangeTitle={(nextTitle) => {
          setTitle(nextTitle);
          if (error) setError(null);
        }}
        onSubmit={handleSubmit}
      />

      <ManualSongLyricsEditor
        key={initialSong?.id ?? "new-song"}
        lyrics={lyrics}
        chords={chords}
        onLyricsChange={setLyrics}
        onChordsChange={setChords}
      />

      {error && (
        <ThemedText type="small" style={styles.errorText}>
          {error}
        </ThemedText>
      )}

      <Pressable
        accessibilityLabel={
          isEditMode ? "Simpan perubahan lagu" : "Simpan lagu"
        }
        accessibilityRole="button"
        disabled={isLoading || isSaving}
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          (pressed || isLoading || isSaving) && styles.pressed,
        ]}
      >
        <ThemedText type="smallBold" style={styles.submitButtonText}>
          {isLoading
            ? "Memuat lagu..."
            : isSaving
              ? "Menyimpan..."
              : isEditMode
                ? "Simpan perubahan"
                : "Simpan lagu"}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    gap: Spacing.three,
  },
  heading: {
    gap: Spacing.half,
  },
  submitButton: {
    minHeight: 48,
    borderRadius: Spacing.two,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.75,
  },
  errorText: {
    color: "#DC2626",
  },
});
