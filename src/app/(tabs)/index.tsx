import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WebBadge } from "@/components/web-badge";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useSongs } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

function formatActivityDate(value?: string) {
  if (!value) {
    return null;
  }
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

export default function HomeScreen() {
  const { songs, isLoading } = useSongs();
  const theme = useTheme();
  const mostRecentlyPlayed = songs
    .filter((song) => song.lastSelectedAt)
    .sort(
      (first, second) =>
        Date.parse(second.lastSelectedAt ?? "") -
        Date.parse(first.lastSelectedAt ?? ""),
    )[0];
  const recentlyAdded = songs
    .filter((song) => song.isCustom)
    .sort((first, second) => {
      const firstCreatedAt = Date.parse(first.createdAt ?? "");
      const secondCreatedAt = Date.parse(second.createdAt ?? "");
      const firstTimestamp = Number.isFinite(firstCreatedAt)
        ? firstCreatedAt
        : 0;
      const secondTimestamp = Number.isFinite(secondCreatedAt)
        ? secondCreatedAt
        : 0;
      return secondTimestamp - firstTimestamp;
    })
    .slice(0, 3);
  const customSongCount = songs.filter((song) => song.isCustom).length;

  function openSong(id: string) {
    router.push({ pathname: "/song/[id]", params: { id } });
  }

  function openCatalog() {
    router.push("/(tabs)/explore");
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ThemedView style={styles.contentInner}>
            <ThemedView style={styles.header}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                RUANG MUSIK LANGGAM
              </ThemedText>
              <ThemedText type="subtitle">Selamat datang</ThemedText>
              <ThemedText themeColor="textSecondary">
                Simpan, temukan, dan lanjutkan belajar lagu favoritmu.
              </ThemedText>
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.libraryCard}>
              <View style={styles.libraryCopy}>
                <ThemedText type="small" themeColor="textSecondary">
                  KOLEKSI LAGU
                </ThemedText>
                <ThemedText type="title">{songs.length}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {customSongCount} lagu buatanmu
                </ThemedText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Jelajahi koleksi lagu"
                onPress={openCatalog}
                style={({ pressed }) => [
                  styles.catalogButton,
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText type="smallBold">Jelajahi lagu</ThemedText>
                <SymbolView
                  accessibilityElementsHidden
                  name={{
                    ios: "arrow.right",
                    android: "arrow_forward",
                    web: "arrow_forward",
                  }}
                  style={{
                    marginLeft: Spacing.two,
                  }}
                  size={20}
                  weight="semibold"
                  tintColor={theme.text}
                />
              </Pressable>
            </ThemedView>

            <ThemedView style={styles.section}>
              <View style={styles.sectionHeading}>
                <ThemedText type="default">Terakhir dibuka</ThemedText>
              </View>
              {isLoading ? (
                <ThemedView type="backgroundElement" style={styles.emptyCard}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Memuat aktivitas lagu…
                  </ThemedText>
                </ThemedView>
              ) : mostRecentlyPlayed ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Lanjutkan lagu ${mostRecentlyPlayed.title}`}
                  onPress={() => openSong(mostRecentlyPlayed.id)}
                  style={({ pressed }) => [pressed && styles.pressed]}
                >
                  <ThemedView
                    type="backgroundSelected"
                    style={styles.recentSongCard}
                  >
                    <View style={styles.musicMark}>
                      <SymbolView
                        accessibilityElementsHidden
                        name={{
                          ios: "music.note.list",
                          android: "music_note",
                          web: "music_note",
                        }}
                        size={24}
                        tintColor={theme.text}
                      />
                    </View>
                    <View style={styles.songInfo}>
                      <ThemedText type="small" themeColor="textSecondary">
                        LANJUTKAN MEMBACA
                      </ThemedText>
                      <ThemedText type="default">
                        {mostRecentlyPlayed.title}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {formatActivityDate(mostRecentlyPlayed.lastSelectedAt)}
                      </ThemedText>
                    </View>
                    <SymbolView
                      accessibilityElementsHidden
                      name={{
                        ios: "chevron.right",
                        android: "chevron_right",
                        web: "chevron_right",
                      }}
                      size={20}
                      weight="bold"
                      tintColor={theme.textSecondary}
                    />
                  </ThemedView>
                </Pressable>
              ) : (
                <ThemedView type="backgroundElement" style={styles.emptyCard}>
                  <ThemedText type="default">Belum ada lagu dibuka</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Buka sebuah lagu untuk melihatnya di sini.
                  </ThemedText>
                </ThemedView>
              )}
            </ThemedView>

            <ThemedView style={styles.section}>
              <View style={styles.sectionHeading}>
                <ThemedText type="default">Baru ditambahkan</ThemedText>
                {recentlyAdded.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Lihat semua lagu"
                    onPress={openCatalog}
                    hitSlop={8}
                  >
                    <ThemedText type="smallBold" themeColor="textSecondary">
                      Lihat semua
                    </ThemedText>
                  </Pressable>
                )}
              </View>
              {isLoading ? (
                <ThemedView type="backgroundElement" style={styles.emptyCard}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Memuat koleksi lagu…
                  </ThemedText>
                </ThemedView>
              ) : recentlyAdded.length > 0 ? (
                <View style={styles.songList}>
                  {recentlyAdded.map((song) => (
                    <Pressable
                      key={song.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Buka lagu ${song.title}`}
                      onPress={() => openSong(song.id)}
                      style={({ pressed }) => [pressed && styles.pressed]}
                    >
                      <ThemedView
                        type="backgroundElement"
                        style={styles.addedSongCard}
                      >
                        <ThemedView
                          type="backgroundSelected"
                          style={styles.songInitial}
                        >
                          <ThemedText type="smallBold">
                            {song.title.trim().charAt(0).toLocaleUpperCase()}
                          </ThemedText>
                        </ThemedView>
                        <View style={styles.songInfo}>
                          <ThemedText type="default">{song.title}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary">
                            {formatActivityDate(song.createdAt) ??
                              "Lagu buatanmu"}
                          </ThemedText>
                        </View>
                        <SymbolView
                          accessibilityElementsHidden
                          name={{
                            ios: "chevron.right",
                            android: "chevron_right",
                            web: "chevron_right",
                          }}
                          size={20}
                          weight="bold"
                          tintColor={theme.textSecondary}
                        />
                      </ThemedView>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <ThemedView type="backgroundElement" style={styles.emptyCard}>
                  <ThemedText type="default">
                    Koleksimu menunggu lagu baru
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Tambahkan lagu dari katalog untuk mulai membangun koleksi.
                  </ThemedText>
                </ThemedView>
              )}
            </ThemedView>

            {Platform.OS === "web" && <WebBadge />}
          </ThemedView>
        </ScrollView>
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
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.five,
  },
  contentInner: {
    width: "100%",
    maxWidth: MaxContentWidth,
    gap: Spacing.five,
  },
  header: {
    gap: Spacing.one,
  },
  libraryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Spacing.three,
  },
  libraryCopy: {
    gap: Spacing.one,
  },
  catalogButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    backgroundColor: "rgba(127, 127, 127, 0.16)",
  },
  section: {
    gap: Spacing.two,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recentSongCard: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  musicMark: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Spacing.three,
    backgroundColor: "rgba(127, 127, 127, 0.16)",
  },
  songInfo: {
    flex: 1,
    gap: Spacing.half,
  },
  emptyCard: {
    gap: Spacing.one,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  songList: {
    gap: Spacing.two,
  },
  addedSongCard: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  songInitial: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
