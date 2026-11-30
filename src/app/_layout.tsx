import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { Colors } from "@/constants/theme";
import { SongsProvider } from "@/context/songs-context";
import { UsbSerialProvider } from "@/context/usb-serial-context";

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const backgroundColor =
    Colors[colorScheme === "dark" ? "dark" : "light"].background;

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <SongsProvider>
        <UsbSerialProvider>
          <AnimatedSplashOverlay />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="song/[id]"
              options={{
                headerShown: true,
                title: "Detail Lagu",
                headerBackTitle: "Kembali",
              }}
            />
          </Stack>
        </UsbSerialProvider>
      </SongsProvider>
    </ThemeProvider>
  );
}
