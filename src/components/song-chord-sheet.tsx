import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { type ChordPlacement } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

type SongChordSheetProps = {
  lyrics: string;
  chords: ChordPlacement[];
};

function getChordLine(
  lineStart: number,
  lineEnd: number,
  chords: ChordPlacement[],
) {
  let column = 0;
  let chordLine = "";

  for (const chord of chords) {
    if (chord.position < lineStart || chord.position > lineEnd) {
      continue;
    }

    const chordColumn = chord.position - lineStart;
    chordLine += " ".repeat(Math.max(0, chordColumn - column)) + chord.name;
    column = chordColumn + chord.name.length;
  }

  return chordLine;
}

export function SongChordSheet({ lyrics, chords }: SongChordSheetProps) {
  const theme = useTheme();
  let lineStart = 0;

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
    >
      <View style={styles.sheet}>
        {lyrics.split("\n").map((line, index) => {
          const currentLineStart = lineStart;
          const lineEnd = currentLineStart + line.length;
          const chordLine = getChordLine(
            currentLineStart,
            lineEnd,
            chords,
          );
          lineStart = lineEnd + 1;

          return (
            <View key={`${currentLineStart}-${index}`} style={styles.lineGroup}>
              <Text style={[styles.chordLine, { color: theme.text }]}>
                {chordLine || "\u00a0"}
              </Text>
              <Text style={[styles.lyricLine, { color: theme.text }]}>
                {line || "\u00a0"}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  lineGroup: {
    gap: 0,
  },
  chordLine: {
    flexShrink: 0,
    fontFamily: "monospace",
    fontSize: 15,
    lineHeight: 20,
  },
  lyricLine: {
    flexShrink: 0,
    fontFamily: "monospace",
    fontSize: 15,
    lineHeight: 20,
  },
});
