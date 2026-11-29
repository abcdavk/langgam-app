import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WebBadge } from "@/components/web-badge";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";

const topSongs = [
  { id: "song-1", title: "Judul lagu 1" },
  { id: "song-2", title: "Judul lagu 2" },
  { id: "song-3", title: "Judul lagu 3" },
];

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ThemedView style={styles.contentInner}>
            <ThemedView style={styles.header}>
              <ThemedText type="subtitle">Lagu langgam</ThemedText>
              <ThemedText themeColor="textSecondary">
                Pilih lagu untuk mulai belajar.
              </ThemedText>
            </ThemedView>

            <ThemedView style={styles.songSection}>
              <ThemedText type="default">Lagu pilihan</ThemedText>

              <View style={styles.songList}>
                {topSongs.map((song, index) => (
                  <ThemedView
                    key={song.id}
                    type="backgroundElement"
                    style={styles.songCard}
                  >
                    <ThemedView
                      type="backgroundSelected"
                      style={styles.rankBadge}
                    >
                      <ThemedText type="smallBold">{index + 1}</ThemedText>
                    </ThemedView>
                    <View style={styles.songInfo}>
                      <ThemedText type="default">{song.title}</ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        Placeholder
                      </ThemedText>
                    </View>
                  </ThemedView>
                ))}
              </View>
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
    paddingBottom: Spacing.three,
  },
  contentInner: {
    width: "100%",
    maxWidth: MaxContentWidth,
    gap: Spacing.five,
  },
  header: {
    gap: Spacing.one,
  },
  songSection: {
    gap: Spacing.three,
  },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  songList: {
    gap: Spacing.two,
  },
  songCard: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  rankBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  songInfo: {
    flex: 1,
    gap: Spacing.half,
  },
});
