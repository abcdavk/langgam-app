import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AddSongForm } from "@/components/add-song-form";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WebBadge } from "@/components/web-badge";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { ALPHABET, type Song, useSongs } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

function getSongGroupLetter(title: string) {
  const firstChar = title.trim().charAt(0).toLocaleUpperCase();
  return /^[A-Z]$/.test(firstChar) ? firstChar : "#";
}

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [actionSong, setActionSong] = useState<Song | null>(null);
  const listRef = useRef<ScrollViewInstance | null>(null);
  const sectionOffsets = useRef<Partial<Record<string, number>>>({});
  const { songs, deleteSong } = useSongs();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const indexLetters = [...ALPHABET];
  const filteredSongs = songs.filter((song) =>
    song.title.toLocaleLowerCase().includes(normalizedQuery),
  );
  const hasSymbolGroup = filteredSongs.some(
    (song) => getSongGroupLetter(song.title) === "#",
  );
  const groupKeys = hasSymbolGroup ? [...indexLetters, "#"] : indexLetters;

  const songGroups = groupKeys
    .map((letter) => ({
      letter,
      songs: filteredSongs
        .filter((song) => getSongGroupLetter(song.title) === letter)
        .sort((a, b) => a.title.localeCompare(b.title)),
    }))
    .filter((group) => group.songs.length > 0);

  const availableLetters = new Set(songGroups.map((group) => group.letter));

  function scrollToLetter(letter: string) {
    const offset = sectionOffsets.current[letter];
    if (offset !== undefined) {
      listRef.current?.scrollTo({ y: offset, animated: true });
    }
  }

  function openAddModal() {
    setEditingSong(null);
    setIsFormModalVisible(true);
  }

  function openEditModal(song: Song) {
    setActionSong(null);
    setEditingSong(song);
    setIsFormModalVisible(true);
  }

  function closeFormModal() {
    setIsFormModalVisible(false);
    setEditingSong(null);
  }

  function handleDeleteSong(song: Song) {
    deleteSong(song.id);
    setActionSong(null);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.content}>
          <ThemedView style={styles.header}>
            <ThemedText type="subtitle">Jelajahi lagu</ThemedText>
            <ThemedText themeColor="textSecondary">
              Cari lagu langgam berdasarkan judul.
            </ThemedText>
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.searchBar}>
            <TextInput
              accessibilityLabel="Cari lagu"
              onChangeText={(text) => {
                setQuery(text);
                listRef.current?.scrollTo({ y: 0, animated: false });
              }}
              placeholder="Cari judul lagu"
              placeholderTextColor={theme.textSecondary}
              returnKeyType="search"
              style={[styles.searchInput, { color: theme.text }]}
              value={query}
            />
          </ThemedView>

          <View style={styles.listAndIndex}>
            <ScrollView
              ref={listRef}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {songGroups.length > 0 ? (
                songGroups.map((group) => (
                  <ThemedView
                    key={group.letter}
                    onLayout={(event) => {
                      sectionOffsets.current[group.letter] =
                        event.nativeEvent.layout.y;
                    }}
                    style={styles.songGroup}
                  >
                    <View style={styles.groupHeading}>
                      <ThemedText type="smallBold">{group.letter}</ThemedText>
                      <ThemedView
                        type="backgroundSelected"
                        style={styles.groupDivider}
                      />
                    </View>

                    {group.songs.map((song) => (
                      <Pressable
                        key={song.id}
                        accessibilityHint="Ketuk untuk melihat lagu atau tekan lama untuk edit dan hapus"
                        accessibilityLabel={song.title}
                        accessibilityRole="button"
                        onLongPress={() => setActionSong(song)}
                        onPress={() =>
                          router.push({
                            pathname: "/song/[id]",
                            params: { id: song.id },
                          })
                        }
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <ThemedView
                          type="backgroundElement"
                          style={styles.songCard}
                        >
                          <ThemedText type="default">{song.title}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary">
                            {song.isCustom ? "Lagu baru" : "Placeholder dulu"}
                          </ThemedText>
                        </ThemedView>
                      </Pressable>
                    ))}
                  </ThemedView>
                ))
              ) : (
                <ThemedView style={styles.emptyState}>
                  <ThemedText type="default">Lagu tidak ditemukan</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Coba kata kunci lain.
                  </ThemedText>
                </ThemedView>
              )}
            </ScrollView>

            <View
              style={styles.alphabetIndex}
              accessibilityLabel="Indeks alfabet"
            >
              {indexLetters.map((letter) => {
                const isAvailable = availableLetters.has(letter);

                return (
                  <Pressable
                    key={letter}
                    accessibilityLabel={`Lompat ke lagu huruf ${letter}`}
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled: !isAvailable,
                      selected: activeLetter === letter,
                    }}
                    disabled={!isAvailable}
                    onPressIn={() => {
                      setActiveLetter(letter);
                      scrollToLetter(letter);
                    }}
                    onPressOut={() => setActiveLetter(null)}
                    style={({ pressed }) => [
                      styles.letterButton,
                      activeLetter === letter && [
                        styles.activeLetterButton,
                        { backgroundColor: theme.backgroundSelected },
                      ],
                      pressed && styles.letterPressed,
                    ]}
                  >
                    <ThemedText
                      type="small"
                      themeColor={isAvailable ? "text" : "textSecondary"}
                      style={styles.letterText}
                    >
                      {letter}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {Platform.OS === "web" && <WebBadge />}
        </ThemedView>
      </SafeAreaView>

      <Pressable
        accessibilityLabel="Tambah lagu"
        accessibilityRole="button"
        onPress={openAddModal}
        style={({ pressed }) => [
          styles.fab,
          {
            bottom:
              (Platform.OS === "ios" ? insets.bottom : 0) + Spacing.three,
          },
          pressed && styles.fabPressed,
        ]}
      >
        <SymbolView
          name={{ ios: "plus", android: "add", web: "add" }}
          size={26}
          tintColor="#FFFFFF"
        />
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={closeFormModal}
        transparent
        visible={isFormModalVisible}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalBackdrop}
        >
          <Pressable
            accessibilityLabel="Tutup form lagu"
            onPress={closeFormModal}
            style={StyleSheet.absoluteFill}
          />
          <ThemedView style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <ThemedText type="default">
                {editingSong ? "Edit lagu" : "Tambah judul lagu"}
              </ThemedText>
              <Pressable
                accessibilityLabel="Tutup"
                accessibilityRole="button"
                onPress={closeFormModal}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText type="small" themeColor="textSecondary">
                  Tutup
                </ThemedText>
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <AddSongForm
                initialSong={editingSong}
                onSuccess={closeFormModal}
                showHeading={false}
              />
            </ScrollView>
          </ThemedView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => setActionSong(null)}
        transparent
        visible={actionSong !== null}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            accessibilityLabel="Tutup pilihan lagu"
            onPress={() => setActionSong(null)}
            style={StyleSheet.absoluteFill}
          />
          {actionSong && (
            <ThemedView style={styles.actionCard}>
              <View style={styles.actionHeader}>
                <ThemedText type="default">{actionSong.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Pilih tindakan untuk lagu ini
                </ThemedText>
              </View>

              <View style={styles.actionButtons}>
                <Pressable
                  accessibilityLabel={`Edit ${actionSong.title}`}
                  accessibilityRole="button"
                  onPress={() => openEditModal(actionSong)}
                  style={({ pressed }) => [pressed && styles.pressed]}
                >
                  <ThemedView
                    type="backgroundElement"
                    style={styles.actionButton}
                  >
                    <SymbolView
                      name={{ ios: "pencil", android: "edit", web: "edit" }}
                      size={18}
                      tintColor={theme.text}
                    />
                    <ThemedText type="default">Edit</ThemedText>
                  </ThemedView>
                </Pressable>

                <Pressable
                  accessibilityLabel={`Hapus ${actionSong.title}`}
                  accessibilityRole="button"
                  onPress={() => handleDeleteSong(actionSong)}
                  style={({ pressed }) => [pressed && styles.pressed]}
                >
                  <ThemedView
                    type="backgroundElement"
                    style={styles.actionButton}
                  >
                    <SymbolView
                      name={{ ios: "trash", android: "delete", web: "delete" }}
                      size={18}
                      tintColor="#DC2626"
                    />
                    <ThemedText type="default" style={styles.deleteText}>
                      Hapus
                    </ThemedText>
                  </ThemedView>
                </Pressable>

                <Pressable
                  accessibilityLabel="Batal"
                  accessibilityRole="button"
                  onPress={() => setActionSong(null)}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <ThemedText type="small" themeColor="textSecondary">
                    Batal
                  </ThemedText>
                </Pressable>
              </View>
            </ThemedView>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: "center",
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.7,
  },
  searchBar: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  searchInput: {
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  listAndIndex: {
    flex: 1,
    minHeight: 0,
    flexDirection: "row",
    gap: Spacing.one,
  },
  listContent: {
    flexGrow: 1,
    gap: Spacing.three,
    paddingRight: Spacing.one,
    paddingBottom: Spacing.six,
  },
  songGroup: {
    gap: Spacing.two,
  },
  groupHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  groupDivider: {
    flex: 1,
    height: 1,
  },
  songCard: {
    minHeight: 68,
    justifyContent: "center",
    gap: Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  alphabetIndex: {
    width: 20,
    justifyContent: "space-between",
    alignItems: "center",
  },
  letterButton: {
    flex: 1,
    minHeight: 18,
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  activeLetterButton: {
    zIndex: 1,
    transform: [{ scale: 1.5 }],
  },
  letterPressed: {
    opacity: 0.6,
  },
  letterText: {
    fontSize: 11,
    lineHeight: 14,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing.six,
    gap: Spacing.one,
  },
  fab: {
    position: "absolute",
    right: Spacing.four + Spacing.five,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  modalCard: {
    width: "100%",
    maxWidth: MaxContentWidth,
    maxHeight: "85%",
    alignSelf: "center",
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeButton: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
  actionCard: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  actionHeader: {
    gap: Spacing.half,
  },
  actionButtons: {
    gap: Spacing.two,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
  },
  deleteText: {
    color: "#DC2626",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: Spacing.two,
  },
});
