import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { type Song, useSongs } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

type AddSongFormProps = {
  initialSong?: Song | null;
  onSuccess?: (song: Song) => void;
  showHeading?: boolean;
};

const scanFields = [
  {
    key: "notes",
    label: "Not musik",
    buttonTitle: "Scan not musik",
    helperText: "Pindai not angka atau balok",
    icon: {
      ios: "music.note.list",
      android: "qr_code_scanner",
      web: "qr_code_scanner",
    } as const,
  },
];

/**
 * Form to add or edit a song title alongside UI-only scan section for musical notes.
 */
export function AddSongForm({
  initialSong = null,
  onSuccess,
  showHeading = true,
}: AddSongFormProps) {
  const isEditMode = Boolean(initialSong);
  const [title, setTitle] = useState(initialSong?.title ?? "");
  const [error, setError] = useState<string | null>(null);
  const { addSong, updateSong } = useSongs();
  const theme = useTheme();

  useEffect(() => {
    setTitle(initialSong?.title ?? "");
    setError(null);
  }, [initialSong]);

  function handleSubmit() {
    const result = initialSong
      ? updateSong(initialSong.id, title)
      : addSong(title);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (!isEditMode) {
      setTitle("");
    }
    setError(null);
    onSuccess?.(result.song);
  }

  return (
    <View style={styles.formContainer}>
      {showHeading && (
        <View style={styles.heading}>
          <ThemedText type="default">
            {isEditMode ? "Edit lagu" : "Tambah judul lagu"}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Masukkan judul lagu dan scan not musiknya.
          </ThemedText>
        </View>
      )}

      <View style={styles.fieldGroup}>
        <ThemedText type="smallBold">Judul lagu</ThemedText>
        <ThemedView
          type="backgroundElement"
          style={[styles.inputWrapper, { borderColor: theme.backgroundSelected }]}
        >
          <TextInput
            accessibilityLabel="Judul lagu"
            autoCapitalize="words"
            maxLength={100}
            onChangeText={(text) => {
              setTitle(text);
              if (error) setError(null);
            }}
            onSubmitEditing={handleSubmit}
            placeholder="Contoh: Bengawan Solo"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="done"
            style={[styles.input, { color: theme.text }]}
            value={title}
          />
        </ThemedView>
      </View>

      {scanFields.map((field) => (
        <View key={field.key} style={styles.fieldGroup}>
          <ThemedText type="smallBold">{field.label}</ThemedText>
          <Pressable
            accessibilityLabel={field.buttonTitle}
            accessibilityRole="button"
            onPress={() => {}}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <ThemedView
              type="backgroundElement"
              style={[
                styles.scanCard,
                { borderColor: theme.backgroundSelected },
              ]}
            >
              <ThemedView
                type="backgroundSelected"
                style={styles.scanIconBox}
              >
                <SymbolView
                  name={field.icon}
                  size={20}
                  tintColor={theme.text}
                />
              </ThemedView>
              <View style={styles.scanTextGroup}>
                <ThemedText type="default">{field.buttonTitle}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {field.helperText}
                </ThemedText>
              </View>
            </ThemedView>
          </Pressable>
        </View>
      ))}

      {error && (
        <ThemedText type="small" style={styles.errorText}>
          {error}
        </ThemedText>
      )}

      <Pressable
        accessibilityLabel={isEditMode ? "Simpan perubahan lagu" : "Simpan lagu"}
        accessibilityRole="button"
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.pressed,
        ]}
      >
        <ThemedText type="smallBold" style={styles.submitButtonText}>
          {isEditMode ? "Simpan perubahan" : "Simpan lagu"}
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
  fieldGroup: {
    gap: Spacing.one,
  },
  inputWrapper: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  input: {
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  scanCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  scanIconBox: {
    width: 40,
    height: 40,
    borderRadius: Spacing.two,
    alignItems: "center",
    justifyContent: "center",
  },
  scanTextGroup: {
    flex: 1,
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
