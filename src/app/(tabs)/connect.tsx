import {
  connect as connectUsb,
  isAvailable,
  listDevices,
  requestPermission,
  type UsbSerialConnection,
  type UsbSerialDevice,
} from "expo-usb-serial";
import { useEffect, useRef, useState } from "react";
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
import { useTheme } from "@/hooks/use-theme";

export default function ConnectScreen() {
  const [devices, setDevices] = useState<UsbSerialDevice[]>([]);
  const [connection, setConnection] = useState<UsbSerialConnection | null>(
    null,
  );
  const [scanning, setScanning] = useState(false);
  const [connectingDeviceId, setConnectingDeviceId] = useState<number | null>(
    null,
  );
  const [status, setStatus] = useState(
    isAvailable
      ? "Pindai perangkat USB untuk memulai."
      : "USB serial hanya tersedia di Android dengan development build.",
  );
  const [receivedData, setReceivedData] = useState("");
  const connectionRef = useRef<UsbSerialConnection | null>(null);
  const subscriptionsRef = useRef<{ remove(): void }[]>([]);
  const connectingRef = useRef(false);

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

  useEffect(
    () => () => {
      subscriptionsRef.current.forEach((subscription) => subscription.remove());
      subscriptionsRef.current = [];
      const activeConnection = connectionRef.current;
      if (activeConnection?.isConnected()) {
        activeConnection.disconnect();
      }
      connectionRef.current = null;
    },
    [],
  );

  const scanDevices = async () => {
    if (!isAvailable) {
      setStatus(
        "USB serial membutuhkan perangkat Android dengan development build; Expo Go tidak didukung.",
      );
      return;
    }

    setScanning(true);
    setStatus("Memindai perangkat USB...");
    try {
      const foundDevices = await listDevices();
      setDevices(foundDevices);
      setStatus(
        foundDevices.length > 0
          ? `${foundDevices.length} perangkat serial USB ditemukan.`
          : "Tidak ada perangkat serial yang ditemukan. Periksa kabel USB OTG.",
      );
    } catch (error) {
      setStatus(`Gagal memindai perangkat: ${getErrorMessage(error)}`);
    } finally {
      setScanning(false);
    }
  };

  const connectDevice = async (device: UsbSerialDevice) => {
    if (connectingRef.current || connectionRef.current) {
      return;
    }

    connectingRef.current = true;
    setConnectingDeviceId(device.deviceId);
    setReceivedData("");
    setStatus("Meminta izin akses USB...");
    try {
      const permissionGranted = await requestPermission({
        deviceId: device.deviceId,
      });
      if (!permissionGranted) {
        setStatus("Izin akses USB ditolak.");
        return;
      }

      setStatus("Menghubungkan ke perangkat...");
      const activeConnection = await connectUsb({
        deviceId: device.deviceId,
        options: { baudRate: 9600 },
      });
      connectionRef.current = activeConnection;
      subscriptionsRef.current = [
        activeConnection.addDataListener((data) => {
          const text = Array.from(data, (byte) =>
            String.fromCharCode(byte),
          ).join("");
          if (text) {
            setReceivedData((previousData) =>
              `${previousData}${text}`.slice(-4000),
            );
          }
        }),
        activeConnection.addErrorListener((error) => {
          if (error.code === "ERR_USB_DISCONNECTED") {
            subscriptionsRef.current.forEach((subscription) =>
              subscription.remove(),
            );
            subscriptionsRef.current = [];
            connectionRef.current = null;
            setConnection(null);
            setStatus("Perangkat USB terputus.");
          } else {
            setStatus(`Kesalahan USB: ${error.message}`);
          }
        }),
      ];
      setConnection(activeConnection);
      setStatus(
        `Terhubung ke ${device.productName ?? device.driverName} pada 9600 baud.`,
      );
    } catch (error) {
      setStatus(`Gagal menghubungkan perangkat: ${getErrorMessage(error)}`);
    } finally {
      connectingRef.current = false;
      setConnectingDeviceId(null);
    }
  };

  const disconnectDevice = () => {
    const activeConnection = connectionRef.current;
    if (!activeConnection) {
      return;
    }

    subscriptionsRef.current.forEach((subscription) => subscription.remove());
    subscriptionsRef.current = [];
    connectionRef.current = null;
    setConnection(null);
    try {
      activeConnection.disconnect();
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
            <ThemedText type="small">{status}</ThemedText>
            <Pressable
              accessibilityRole="button"
              onPress={scanDevices}
              disabled={scanning || connectingDeviceId !== null}
              style={({ pressed }) => [
                styles.actionButton,
                (pressed || scanning) && styles.pressed,
                (scanning || connectingDeviceId !== null) &&
                  styles.disabledButton,
              ]}
            >
              <ThemedText type="smallBold" style={styles.actionButtonText}>
                {scanning ? "Memindai..." : "Pindai perangkat USB"}
              </ThemedText>
              {scanning && <ActivityIndicator color="#ffffff" size="small" />}
            </Pressable>

            {devices.map((device) => (
              <ThemedView
                key={device.deviceId}
                type="backgroundSelected"
                style={styles.deviceCard}
              >
                <ThemedText type="smallBold">
                  {device.productName ?? device.driverName}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {device.manufacturerName
                    ? `${device.manufacturerName} · `
                    : ""}
                  VID {device.vendorId} / PID {device.productId}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {device.driverName} · {device.portCount} port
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
          </Collapsible>
          <Collapsible title="Langkah 2: Hubungkan HP dengan Arduino">
            <ThemedText type="small">
              Hubungkan HP dengan Arduino Shield menggunakan kabel USB.
            </ThemedText>
          </Collapsible>
          <Collapsible title="Langkah 3: Hubungkan dengan aplikasi">
            <ThemedText type="small">
              Tekan {'"Pindai perangkat USB"'}, lalu pilih perangkat yang
              ditemukan dan izinkan akses USB. Baud rate koneksi saat ini 9600.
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
  collapsibleContent: {
    alignItems: "center",
  },
  imageTutorial: {
    width: "100%",
    aspectRatio: 296 / 171,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
  imageReact: {
    width: 100,
    height: 100,
    alignSelf: "center",
  },
});

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
