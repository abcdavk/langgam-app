import { forwardRef, useImperativeHandle, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { AddSongForm } from "@/components/add-song-form";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { type Song } from "@/context/songs-context";

export type SongFormModalHandle = {
  openAdd: () => void;
  openEdit: (song: Song) => void;
};

export const SongFormModal = forwardRef<SongFormModalHandle>(
  function SongFormModal(_props, ref) {
    const [isVisible, setIsVisible] = useState(false);
    const [editingSong, setEditingSong] = useState<Song | null>(null);
    const [formSession, setFormSession] = useState(0);

    useImperativeHandle(
      ref,
      () => ({
        openAdd() {
          setEditingSong(null);
          setFormSession((session) => session + 1);
          setIsVisible(true);
        },
        openEdit(song) {
          setEditingSong(song);
          setFormSession((session) => session + 1);
          setIsVisible(true);
        },
      }),
      [],
    );

    function close() {
      setIsVisible(false);
      setEditingSong(null);
    }

    return (
      <Modal
        animationType="fade"
        onRequestClose={close}
        transparent
        visible={isVisible}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.backdrop}
        >
          <Pressable
            accessibilityLabel="Tutup form lagu"
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
          <ThemedView style={styles.card}>
            <View style={styles.header}>
              <ThemedText type="default">
                {editingSong ? "Edit lagu" : "Tambah judul lagu"}
              </ThemedText>
              <Pressable
                accessibilityLabel="Tutup"
                accessibilityRole="button"
                onPress={close}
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
                key={formSession}
                initialSong={editingSong}
                onSuccess={close}
                showHeading={false}
              />
            </ScrollView>
          </ThemedView>
        </KeyboardAvoidingView>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  card: {
    width: "100%",
    maxWidth: MaxContentWidth,
    maxHeight: "85%",
    alignSelf: "center",
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeButton: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
});
