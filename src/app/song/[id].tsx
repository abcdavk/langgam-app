import { Stack, useLocalSearchParams, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SongChordSheet } from "@/components/song-chord-sheet";
import {
  SongFormModal,
  type SongFormModalHandle,
} from "@/components/song-form-modal";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useSongs } from "@/context/songs-context";
import { useUsbSerial } from "@/context/usb-serial-context";
import { useTheme } from "@/hooks/use-theme";
import { parseSongNotation } from "@/services/song-notation";

function confirmDeleteSong(title: string) {
  const message = `Hapus lagu "${title}" dari daftar?`;
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(message));
  }

  return new Promise<boolean>((resolve) => {
    Alert.alert(
      "Hapus lagu?",
      message,
      [
        { text: "Batal", style: "cancel", onPress: () => resolve(false) },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

export default function SongDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { deleteSong, getSongById, isLoading, markSongSelected } = useSongs();
  const { connection, sendSequence } = useUsbSerial();
  const theme = useTheme();
  const songFormRef = useRef<SongFormModalHandle | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [actionMessage, setActionMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);
  const songId = Array.isArray(id) ? id[0] : id;
  const song = songId ? getSongById(songId) : undefined;

  useEffect(() => {
    if (!songId || isLoading) {
      return;
    }

    void markSongSelected(songId).then((result) => {
      if (!result.ok) {
        console.error("Tidak dapat mencatat lagu terakhir dibuka.", result.error);
      }
    });
  }, [isLoading, markSongSelected, songId]);

  async function handleUpload() {
    if (!song || !connection || isUploading) {
      return;
    }

    const notation = parseSongNotation(song.chords);
    if (notation.length === 0) {
      setActionMessage({
        text: "Lagu ini belum memiliki angka notasi untuk dikirim.",
      });
      return;
    }

    setIsUploading(true);
    setActionMessage(null);
    try {
      await sendSequence(notation);
      setActionMessage({
        text: `${notation.length} angka notasi berhasil dikirim.`,
      });
    } catch (error) {
      setActionMessage({
        text: `Upload gagal: ${error instanceof Error ? error.message : String(error)}`,
        isError: true,
      });
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete() {
    if (!song || !(await confirmDeleteSong(song.title))) {
      return;
    }

    try {
      const result = await deleteSong(song.id);
      if (!result.ok) {
        setActionMessage({ text: result.error, isError: true });
        return;
      }
      router.back();
    } catch (error) {
      setActionMessage({
        text: `Lagu gagal dihapus: ${error instanceof Error ? error.message : String(error)}`,
        isError: true,
      });
    }
  }

  if (!song) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.notFoundWrapper}>
          <ThemedText type="subtitle">Lagu tidak ditemukan</ThemedText>
          <ThemedText themeColor="textSecondary">
            Judul lagu ini mungkin sudah dihapus dari daftar.
          </ThemedText>
          <Pressable
            accessibilityLabel="Kembali"
            accessibilityRole="button"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}
          >
            <ThemedText type="smallBold">Kembali</ThemedText>
          </Pressable>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: song.title }} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentInner}>
          <ThemedView type="backgroundElement" style={styles.titleCard}>
            <ThemedText type="small" themeColor="textSecondary">
              Judul lagu
            </ThemedText>
            <ThemedText type="subtitle">{song.title}</ThemedText>
          </ThemedView>

          <Pressable
            accessibilityLabel="Upload notasi ke Arduino"
            accessibilityRole="button"
            accessibilityState={{
              disabled: !connection || isUploading,
            }}
            disabled={!connection || isUploading}
            onPress={() => void handleUpload()}
            style={({ pressed }) => [
              styles.uploadButton,
              {
                backgroundColor: connection
                  ? "#2563EB"
                  : theme.backgroundSelected,
              },
              pressed && styles.pressed,
              (!connection || isUploading) && styles.disabledButton,
            ]}
          >
            <SymbolView
              name={{
                ios: "square.and.arrow.up",
                android: "upload",
                web: "upload",
              }}
              size={20}
              tintColor={connection ? "#FFFFFF" : theme.textSecondary}
            />
            <ThemedText
              type="smallBold"
              style={{ color: connection ? "#FFFFFF" : theme.textSecondary }}
            >
              {isUploading ? "Mengirim..." : "Upload"}
            </ThemedText>
          </Pressable>

          <View style={styles.songActions}>
            <Pressable
              accessibilityLabel={`Edit notasi ${song.title}`}
              accessibilityRole="button"
              onPress={() => songFormRef.current?.openEdit(song)}
              style={({ pressed }) => [
                styles.songActionButton,
                { backgroundColor: theme.backgroundElement },
                pressed && styles.pressed,
              ]}
            >
              <SymbolView
                name={{ ios: "pencil", android: "edit", web: "edit" }}
                size={18}
                tintColor={theme.text}
              />
              <ThemedText type="smallBold">Edit</ThemedText>
            </Pressable>
            <Pressable
              accessibilityLabel={`Hapus ${song.title}`}
              accessibilityRole="button"
              onPress={() => void handleDelete()}
              style={({ pressed }) => [
                styles.songActionButton,
                { backgroundColor: theme.backgroundElement },
                pressed && styles.pressed,
              ]}
            >
              <SymbolView
                name={{ ios: "trash", android: "delete", web: "delete" }}
                size={18}
                tintColor="#DC2626"
              />
              <ThemedText type="smallBold" style={styles.deleteText}>
                Hapus
              </ThemedText>
            </Pressable>
          </View>

          {actionMessage && (
            <ThemedText
              type="small"
              style={actionMessage.isError ? styles.errorText : undefined}
              themeColor={actionMessage.isError ? "text" : "textSecondary"}
            >
              {actionMessage.text}
            </ThemedText>
          )}

          <ThemedView type="backgroundElement" style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <SymbolView
                name={{
                  ios: "music.note.list",
                  android: "music_note",
                  web: "music_note",
                }}
                size={18}
                tintColor={theme.text}
              />
              <ThemedText type="smallBold">Chord sheet</ThemedText>
            </View>

            {song.lyrics !== undefined || song.chords?.length ? (
              <SongChordSheet
                chords={song.chords ?? []}
                lyrics={song.lyrics ?? ""}
              />
            ) : (
              <ThemedView style={styles.sectionBody}>
                <ThemedText
                  type="default"
                  themeColor={song.notes ? "text" : "textSecondary"}
                >
                  {song.notes || "Belum ada chord sheet manual."}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>
        </View>
      </ScrollView>
      <SongFormModal ref={songFormRef} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  contentInner: {
    width: "100%",
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  titleCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    minHeight: 48,
    borderRadius: Spacing.three,
  },
  disabledButton: {
    opacity: 0.6,
  },
  songActions: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  songActionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    minHeight: 44,
    borderRadius: Spacing.three,
  },
  deleteText: {
    color: "#DC2626",
  },
  errorText: {
    color: "#DC2626",
  },
  sectionCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  sectionBody: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    minHeight: 120,
  },
  notFoundWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  backButton: {
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
