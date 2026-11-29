import { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WebBadge } from "@/components/web-badge";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

const alphabet = Array.from({ length: 26 }, (_, index) =>
  String.fromCharCode(65 + index),
);

const placeholderSongs = alphabet.map((letter) => ({
  id: `song-${letter}`,
  title: `${letter}`,
}));

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const listRef = useRef<ScrollViewInstance | null>(null);
  const sectionOffsets = useRef<Partial<Record<string, number>>>({});
  const theme = useTheme();
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const songGroups = alphabet
    .map((letter) => ({
      letter,
      songs: placeholderSongs.filter(
        (song) =>
          song.title.startsWith(letter) &&
          song.title.toLocaleLowerCase().includes(normalizedQuery),
      ),
    }))
    .filter((group) => group.songs.length > 0);

  const availableLetters = new Set(songGroups.map((group) => group.letter));

  function scrollToLetter(letter: string) {
    const offset = sectionOffsets.current[letter];
    if (offset !== undefined) {
      listRef.current?.scrollTo({ y: offset, animated: true });
    }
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

          <ThemedView style={styles.listAndIndex}>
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
                      <ThemedView
                        key={song.id}
                        type="backgroundElement"
                        style={styles.songCard}
                      >
                        <ThemedText type="default">{song.title}</ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          Placeholder dulu
                        </ThemedText>
                      </ThemedView>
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
              {alphabet.map((letter) => {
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
          </ThemedView>

          {Platform.OS === "web" && <WebBadge />}
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingBottom: BottomTabInset,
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
    // flex: 1,
    minHeight: 0,
    flexDirection: "row",
    gap: Spacing.one,
    paddingBottom: Spacing.six,
  },
  listContent: {
    flexGrow: 1,
    gap: Spacing.three,
    paddingRight: Spacing.one,
    paddingBottom: Spacing.one,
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
});
