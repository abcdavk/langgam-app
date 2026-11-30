import { Image } from "expo-image";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Collapsible } from "@/components/ui/collapsible";
import { WebBadge } from "@/components/web-badge";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useUsbSerial } from "@/context/usb-serial-context";
import { useTheme } from "@/hooks/use-theme";
import {
  connectUsbDevice,
  isUsbSerialAvailable,
  listUsbDevices,
  requestUsbPermission,
  type UsbSerialDevice,
} from "@/services/usb-serial";

export default function ConnectScreen() {
  const [devices, setDevices] = useState<UsbSerialDevice[]>([]);
  const [scanning, setScanning] = useState(false);
  const [connectingDeviceId, setConnectingDeviceId] = useState<number | null>(
    null,
  );
  const [status, setStatus] = useState(
    isUsbSerialAvailable
      ? "Pindai perangkat USB untuk memulai."
      : "USB serial hanya tersedia di build Android yang menyertakan modul USB; Expo Go tidak didukung.",
  );
  const connectingRef = useRef(false);
  const { connection, receivedData, attachConnection, disconnect } =
    useUsbSerial();

  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

  const scanDevices = async () => {
    if (!isUsbSerialAvailable) {
      setStatus(
        "USB serial membutuhkan build Android yang menyertakan modul USB; Expo Go tidak didukung.",
      );
      return;
    }

    setScanning(true);
    setStatus("Memindai perangkat USB...");
    try {
      const foundDevices = await listUsbDevices();
      setDevices(foundDevices);
      setStatus(
        foundDevices.length > 0
          ? `${foundDevices.length} perangkat USB ditemukan.`
          : "Tidak ada perangkat USB yang ditemukan. Periksa kabel USB OTG.",
      );
    } catch (error) {
      setStatus(`Gagal memindai perangkat: ${getErrorMessage(error)}`);
    } finally {
      setScanning(false);
    }
  };

  const connectDevice = async (device: UsbSerialDevice) => {
    if (connectingRef.current || connection) {
      return;
    }

    connectingRef.current = true;
    setConnectingDeviceId(device.deviceId);
    setStatus("Meminta izin akses USB...");
    try {
      const permissionGranted = await requestUsbPermission(device.deviceId);
      if (!permissionGranted) {
        setStatus(
          "Permintaan izin USB dikirim. Izinkan pada dialog Android, lalu tekan Hubungkan lagi.",
        );
        return;
      }

      setStatus("Menghubungkan ke perangkat...");
      const activeConnection = await connectUsbDevice(device.deviceId, 9600);
      attachConnection(activeConnection);
      setStatus(
        `Terhubung ke perangkat USB ${device.deviceId} pada 9600 baud.`,
      );
    } catch (error) {
      setStatus(`Gagal menghubungkan perangkat: ${getErrorMessage(error)}`);
    } finally {
      connectingRef.current = false;
      setConnectingDeviceId(null);
    }
  };

  const disconnectDevice = async () => {
    if (!connection) {
      return;
    }

    try {
      await disconnect();
      setStatus("Koneksi USB diputus.");
    } catch (error) {
      setStatus(`Gagal memutus koneksi USB: ${getErrorMessage(error)}`);
    }
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="subtitle">Hubungkan</ThemedText>
          <ThemedText style={styles.centerText} themeColor="textSecondary">
            Hubungkan Arduino Uno R3 atau perangkat serial USB lain melalui
            kabel OTG.
          </ThemedText>

          <ThemedView type="backgroundElement" style={styles.connectionCard}>
            <ThemedText type="small">
              {connection
                ? `Terhubung ke perangkat USB ${connection.deviceId} pada 9600 baud.`
                : status}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              onPress={scanDevices}
              disabled={
                scanning || connectingDeviceId !== null || connection !== null
              }
              style={({ pressed }) => [
                styles.actionButton,
                (pressed || scanning) && styles.pressed,
                (scanning ||
                  connectingDeviceId !== null ||
                  connection !== null) &&
                  styles.disabledButton,
              ]}
            >
              <ThemedText type="smallBold" style={styles.actionButtonText}>
                {scanning
                  ? "Memindai..."
                  : connection
                    ? "Berhasil terhubung"
                    : "Pindai perangkat USB"}
              </ThemedText>
              {scanning && <ActivityIndicator color="#ffffff" size="small" />}
            </Pressable>

            {connection && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/(tabs)/explore")}
                style={({ pressed }) => [
                  styles.continueButton,
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText type="smallBold" style={styles.actionButtonText}>
                  Lanjutkan
                </ThemedText>
              </Pressable>
            )}

            {devices.map((device) => (
              <ThemedView
                key={device.deviceId}
                type="backgroundSelected"
                style={styles.deviceCard}
              >
                <ThemedText type="smallBold">
                  Perangkat USB {device.deviceId}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  VID {device.vendorId} / PID {device.productId}
                </ThemedText>
                {connection?.deviceId === device.deviceId ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={disconnectDevice}
                    style={({ pressed }) => [
                      styles.actionButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <ThemedText
                      type="smallBold"
                      style={styles.actionButtonText}
                    >
                      Putuskan koneksi
                    </ThemedText>
                  </Pressable>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => connectDevice(device)}
                    disabled={
                      connection !== null || connectingDeviceId !== null
                    }
                    style={({ pressed }) => [
                      styles.actionButton,
                      pressed && styles.pressed,
                      (connection !== null || connectingDeviceId !== null) &&
                        styles.disabledButton,
                    ]}
                  >
                    <ThemedText
                      type="smallBold"
                      style={styles.actionButtonText}
                    >
                      {connectingDeviceId === device.deviceId
                        ? "Menghubungkan..."
                        : "Hubungkan"}
                    </ThemedText>
                  </Pressable>
                )}
              </ThemedView>
            ))}

            {connection && (
              <ThemedView type="backgroundSelected" style={styles.dataPanel}>
                <ThemedText type="smallBold">Data serial masuk</ThemedText>
                <ScrollView nestedScrollEnabled style={styles.dataScroll}>
                  <ThemedText type="code" themeColor="textSecondary">
                    {receivedData || "Menunggu data dari Arduino..."}
                  </ThemedText>
                </ScrollView>
              </ThemedView>
            )}
          </ThemedView>
        </ThemedView>

        {/* Tutorial */}
        <ThemedView style={styles.sectionsWrapper}>
          <ThemedText type="subtitle">Tutorial</ThemedText>
          <Collapsible title="Langkah 1: Siapkan Arduino Shield">
            <ThemedText type="small">
              Hubungkan kabel hitam ke input{" "}
              <ThemedText type="code">{"'Sensor'"}</ThemedText> dan kabel merah
              ke input <ThemedText type="code">{"'LED'"}</ThemedText>.
            </ThemedText>
            <Image
              source={require("@/assets/images/tutorial/1.jpeg")}
              contentFit="contain"
              style={styles.imageTutorial}
            />
          </Collapsible>
          <Collapsible title="Langkah 2: Hubungkan HP dengan Arduino">
            <ThemedText type="small">
              Hubungkan HP dengan Arduino Shield menggunakan kabel USB.
            </ThemedText>
            <Image
              source={require("@/assets/images/tutorial/2.jpeg")}
              contentFit="contain"
              style={styles.imageTutorial}
            />
          </Collapsible>
          <Collapsible title="Langkah 3: Hubungkan dengan aplikasi">
            <ThemedText type="small">
              Tekan {'"Pindai perangkat USB"'}, lalu pilih perangkat yang
              ditemukan dan izinkan akses USB. Setelah berhasil terhubung, tekan
              tombol Lanjutkan untuk memilih lagu.
            </ThemedText>
            <Image
              source={require("@/assets/images/tutorial/3.jpeg")}
              contentFit="contain"
              style={styles.imageTutorial}
            />
          </Collapsible>
          <Collapsible title="Langkah 4: Upload lagu ke arduino">
            <ThemedText type="small">
              Tekan {'"Lanjutkan"'}, pilih lagu, lalu klik tombol upload.
              Arduino sudah siap.
            </ThemedText>
          </Collapsible>
        </ThemedView>
        {Platform.OS === "web" && <WebBadge />}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
  },
  titleContainer: {
    gap: Spacing.one,
    alignItems: "flex-start",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
  },
  centerText: {
    textAlign: "left",
    marginBottom: Spacing.five,
  },
  pressed: {
    opacity: 0.7,
  },
  disabledButton: {
    opacity: 0.5,
  },
  connectionCard: {
    width: "100%",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  actionButton: {
    flexDirection: "row",
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    justifyContent: "center",
    gap: Spacing.two,
    alignItems: "center",
    backgroundColor: "#1d4ed8",
  },
  continueButton: {
    flexDirection: "row",
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#15803d",
  },
  actionButtonText: {
    color: "#ffffff",
  },
  deviceCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  dataPanel: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  dataScroll: {
    maxHeight: 180,
  },
  sectionsWrapper: {
    gap: Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  imageTutorial: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
});

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
