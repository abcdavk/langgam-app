import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function SongEntryMethods() {
  const [showScanNotice, setShowScanNotice] = useState(false);
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">Metode penambahan lagu</ThemedText>
      <View style={styles.options}>
        <Pressable
          accessibilityHint="Menampilkan keterangan fitur dummy"
          accessibilityLabel="Scan lagu, fitur dummy"
          accessibilityRole="button"
          accessibilityState={{ selected: showScanNotice }}
          onPress={() => setShowScanNotice((visible) => !visible)}
          style={({ pressed }) => [
            styles.optionPressable,
            pressed && styles.pressed,
          ]}
        >
          <ThemedView type="backgroundElement" style={styles.option}>
            <SymbolView
              name={{
                ios: "doc.viewfinder",
                android: "document_scanner",
                web: "document_scanner",
              }}
              size={20}
              tintColor={theme.textSecondary}
            />
            <View style={styles.optionLabel}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                Scan lagu
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Fitur dummy
              </ThemedText>
            </View>
          </ThemedView>
        </Pressable>
        <ThemedView type="backgroundSelected" style={styles.option}>
          <SymbolView
            name={{ ios: "hand.draw", android: "draw", web: "draw" }}
            size={20}
            tintColor={theme.text}
          />
          <ThemedText type="smallBold">Manual</ThemedText>
        </ThemedView>
      </View>
      {showScanNotice && (
        <ThemedView type="backgroundElement" style={styles.dummyNotice}>
          <ThemedText type="small" themeColor="textSecondary">
            Pemindaian lagu masih fitur dummy. Gunakan metode Manual untuk
            menambahkan lagu.
          </ThemedText>
        </ThemedView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  options: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  optionPressable: {
    flex: 1,
    borderRadius: Spacing.two,
    overflow: "hidden",
  },
  option: {
    flex: 1,
    minHeight: 64,
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.half,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    alignItems: "center",
  },
  optionLabel: {
    alignItems: "flex-start",
    gap: Spacing.half,
  },
  dummyNotice: {
    padding: Spacing.two,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
});
