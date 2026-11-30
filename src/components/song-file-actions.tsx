import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useSongs } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";
import { exportSongFile, importSongFile } from "@/services/song-file-transfer";
import { SymbolView } from "expo-symbols";

function confirmImport() {
  const message =
    "Mengimpor file akan mengganti seluruh daftar lagu saat ini. Lanjutkan?";
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(message));
  }

  return new Promise<boolean>((resolve) => {
    Alert.alert(
      "Ganti daftar lagu?",
      message,
      [
        { text: "Batal", style: "cancel", onPress: () => resolve(false) },
        {
          text: "Impor",
          style: "destructive",
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function SongFileActions() {
  const { songs, isLoading, storageError, replaceSongs } = useSongs();
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const theme = useTheme();

  async function handleExport() {
    setIsBusy(true);
    setMessage(null);
    setActionError(null);
    try {
      await exportSongFile(songs);
      setMessage("File songs.json berhasil diekspor.");
    } catch (error) {
      console.error("Ekspor file songs.json gagal.", error);
      setActionError(
        __DEV__ ? `Ekspor gagal: ${getErrorMessage(error)}` : "Ekspor gagal",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function handleImport() {
    setIsBusy(true);
    setMessage(null);
    setActionError(null);
    try {
      const importedSongs = await importSongFile();
      if (!importedSongs) {
        return;
      }
      if (!(await confirmImport())) {
        return;
      }

      const result = await replaceSongs(importedSongs);
      if (!result.ok) {
        setActionError(result.error);
        return;
      }
      setMessage(`${importedSongs.length} lagu berhasil diimpor.`);
    } catch (error) {
      setActionError(`Impor gagal: ${getErrorMessage(error)}`);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ekspor file lagu JSON"
          disabled={isLoading || isBusy}
          onPress={handleExport}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: theme.backgroundElement },
            (pressed || isLoading || isBusy) && styles.pressed,
          ]}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              gap: 3,
              alignItems: "center",
            }}
          >
            <SymbolView
              name={{ ios: "arrow.up", android: "upload", web: "upload" }}
              size={24}
              tintColor={theme.text}
            />
            <ThemedText type="smallBold">Ekspor</ThemedText>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Impor file lagu JSON"
          disabled={isLoading || isBusy}
          onPress={handleImport}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: theme.backgroundElement },
            (pressed || isLoading || isBusy) && styles.pressed,
          ]}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              gap: 3,
              alignItems: "center",
            }}
          >
            <SymbolView
              name={{ ios: "arrow.down", android: "download", web: "download" }}
              size={24}
              tintColor={theme.text}
            />
            <ThemedText type="smallBold">Impor</ThemedText>
          </View>
        </Pressable>
        {isBusy && <ActivityIndicator color={theme.textSecondary} />}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Disimpan otomatis di perangkat. Akses file sistem diminta saat impor
        atau ekspor.
      </ThemedText>
      {storageError && (
        <ThemedView type="backgroundElement" style={styles.notice}>
          <ThemedText type="small" style={styles.errorText}>
            {storageError}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Impor file JSON yang valid untuk memulihkan penyimpanan.
          </ThemedText>
        </ThemedView>
      )}
      {actionError && (
        <ThemedText type="small" style={styles.errorText}>
          {actionError}
        </ThemedText>
      )}
      {message && (
        <ThemedText type="small" themeColor="textSecondary">
          {message}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  button: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
  },
  notice: {
    gap: Spacing.half,
    padding: Spacing.two,
    borderRadius: Spacing.two,
  },
  errorText: {
    color: "#DC2626",
  },
});
