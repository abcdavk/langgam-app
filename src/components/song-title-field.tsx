import { StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type SongTitleFieldProps = {
  title: string;
  onChangeTitle: (title: string) => void;
  onSubmit: () => void;
};

export function SongTitleField({
  title,
  onChangeTitle,
  onSubmit,
}: SongTitleFieldProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">Judul lagu</ThemedText>
      <ThemedView
        type="backgroundElement"
        style={[
          styles.inputWrapper,
          { borderColor: theme.backgroundSelected },
        ]}
      >
        <TextInput
          accessibilityLabel="Judul lagu"
          autoCapitalize="words"
          maxLength={100}
          onChangeText={onChangeTitle}
          onSubmitEditing={onSubmit}
          placeholder="Contoh: Bengawan Solo"
          placeholderTextColor={theme.textSecondary}
          returnKeyType="done"
          style={[styles.input, { color: theme.text }]}
          value={title}
        />
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  inputWrapper: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  input: {
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
});
