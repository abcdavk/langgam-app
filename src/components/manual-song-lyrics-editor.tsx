import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import type { ChordPlacement } from "@/context/songs-context";
import { useTheme } from "@/hooks/use-theme";

type ManualSongLyricsEditorProps = {
  lyrics: string;
  chords: ChordPlacement[];
  onLyricsChange: (lyrics: string) => void;
  onChordsChange: (chords: ChordPlacement[]) => void;
};

function adjustChordPositions(
  chords: ChordPlacement[],
  oldLyrics: string,
  newLyrics: string,
) {
  let prefixLength = 0;
  while (
    prefixLength < oldLyrics.length &&
    prefixLength < newLyrics.length &&
    oldLyrics[prefixLength] === newLyrics[prefixLength]
  ) {
    prefixLength += 1;
  }

  let suffixLength = 0;
  while (
    suffixLength < oldLyrics.length - prefixLength &&
    suffixLength < newLyrics.length - prefixLength &&
    oldLyrics[oldLyrics.length - suffixLength - 1] ===
      newLyrics[newLyrics.length - suffixLength - 1]
  ) {
    suffixLength += 1;
  }

  const oldChangeEnd = oldLyrics.length - suffixLength;
  const newChangeEnd = newLyrics.length - suffixLength;
  const positionDelta = newLyrics.length - oldLyrics.length;

  return chords.flatMap((chord) => {
    if (
      chord.position < prefixLength ||
      (newChangeEnd > prefixLength && chord.position === prefixLength)
    ) {
      return [chord];
    }

    if (chord.position >= oldChangeEnd) {
      return [{ ...chord, position: chord.position + positionDelta }];
    }

    return [];
  });
}

function getChordLocation(lyrics: string, position: number) {
  const precedingText = lyrics.slice(0, position);
  const lineStart = precedingText.lastIndexOf("\n") + 1;
  return {
    line: precedingText.split("\n").length,
    column: precedingText.length - lineStart + 1,
  };
}

export function ManualSongLyricsEditor({
  lyrics,
  chords,
  onLyricsChange,
  onChordsChange,
}: ManualSongLyricsEditorProps) {
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [chordName, setChordName] = useState("");
  const [chordError, setChordError] = useState<string | null>(null);
  const theme = useTheme();
  const selectionLocation = getChordLocation(
    lyrics,
    Math.min(selection.start, lyrics.length),
  );

  function handleLyricsChange(nextLyrics: string) {
    onChordsChange(adjustChordPositions(chords, lyrics, nextLyrics));
    onLyricsChange(nextLyrics);
    setChordError(null);
  }

  function handleAddChord() {
    const name = chordName.trim();
    if (!name) {
      setChordError("Masukkan nama notasi terlebih dahulu.");
      return;
    }

    const position = Math.min(selection.start, lyrics.length);
    const remainingChords = chords.filter(
      (chord) => chord.position !== position,
    );
    const overlaps = remainingChords.some(
      (chord) =>
        position < chord.position + chord.name.length &&
        chord.position < position + name.length,
    );

    if (overlaps) {
      setChordError("Posisi notasi bertumpuk. Pilih posisi lirik yang lain.");
      return;
    }

    onChordsChange(
      [...remainingChords, { position, name }].sort(
        (first, second) => first.position - second.position,
      ),
    );
    setChordName("");
    setChordError(null);
  }

  return (
    <View style={styles.fieldGroup}>
      <ThemedText type="smallBold">Lirik dan posisi notasi</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {`Posisi L${selectionLocation.line}:${selectionLocation.column}. Ketuk lirik untuk memilih lokasi notasi.`}
      </ThemedText>
      <ThemedView
        type="backgroundElement"
        style={[
          styles.lyricsWrapper,
          { borderColor: theme.backgroundSelected },
        ]}
      >
        <TextInput
          accessibilityLabel="Lirik lagu"
          multiline
          onChangeText={handleLyricsChange}
          onSelectionChange={(event) =>
            setSelection(event.nativeEvent.selection)
          }
          placeholder="Tulis lirik lagu di sini..."
          placeholderTextColor={theme.textSecondary}
          selectionColor={theme.text}
          style={[styles.lyricsInput, { color: theme.text }]}
          textAlignVertical="top"
          value={lyrics}
        />
      </ThemedView>

      <View style={styles.chordEntry}>
        <ThemedView
          type="backgroundElement"
          style={[
            styles.chordInputWrapper,
            { borderColor: theme.backgroundSelected },
          ]}
        >
          <TextInput
            accessibilityLabel="Nama notasi"
            autoCapitalize="none"
            maxLength={12}
            onChangeText={(text) => {
              setChordName(text);
              if (chordError) setChordError(null);
            }}
            onSubmitEditing={handleAddChord}
            placeholder="Contoh: 2"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="done"
            style={[styles.input, { color: theme.text }]}
            value={chordName}
          />
        </ThemedView>
        <Pressable
          accessibilityLabel="Sisipkan notasi pada posisi lirik"
          accessibilityRole="button"
          onPress={handleAddChord}
          style={({ pressed }) => [
            styles.addChordButton,
            pressed && styles.pressed,
          ]}
        >
          <ThemedView
            type="backgroundSelected"
            style={styles.addChordButtonContent}
          >
            <SymbolView
              name={{ ios: "plus", android: "add", web: "add" }}
              size={18}
              tintColor={theme.text}
            />
            <ThemedText type="smallBold">Sisipkan</ThemedText>
          </ThemedView>
        </Pressable>
      </View>
      {chordError && (
        <ThemedText type="small" style={styles.errorText}>
          {chordError}
        </ThemedText>
      )}

      {chords.length > 0 && (
        <View style={styles.chordList}>
          {chords.map((chord) => {
            const location = getChordLocation(lyrics, chord.position);
            return (
              <Pressable
                key={`${chord.position}-${chord.name}`}
                accessibilityLabel={`Hapus notasi ${chord.name}`}
                accessibilityRole="button"
                onPress={() =>
                  onChordsChange(
                    chords.filter((item) => item.position !== chord.position),
                  )
                }
                style={({ pressed }) => [
                  styles.chordChip,
                  { backgroundColor: theme.backgroundSelected },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText type="smallBold">{chord.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {`L${location.line}:${location.column}`}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    gap: Spacing.one,
  },
  input: {
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  lyricsWrapper: {
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  lyricsInput: {
    height: 180,
    padding: Spacing.three,
    fontFamily: "monospace",
    fontSize: 16,
    lineHeight: 24,
  },
  chordEntry: {
    marginTop: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  chordInputWrapper: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  addChordButton: {
    borderRadius: Spacing.two,
    overflow: "hidden",
  },
  addChordButtonContent: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  chordList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  chordChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.75,
  },
  errorText: {
    color: "#DC2626",
  },
});
