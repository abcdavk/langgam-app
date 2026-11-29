import { Stack, useLocalSearchParams, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useSongs } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

export default function SongDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSongById } = useSongs();
  const theme = useTheme();
  const songId = Array.isArray(id) ? id[0] : id;
  const song = songId ? getSongById(songId) : undefined;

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
              <ThemedText type="smallBold">Not musik</ThemedText>
            </View>

            <ThemedView style={styles.sectionBody}>
              <ThemedText
                type="default"
                themeColor={song.notes ? "text" : "textSecondary"}
              >
                {song.notes || "Belum ada not musik hasil scan."}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        </View>
      </ScrollView>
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
