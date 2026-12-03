import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import type { UsbSerialConnection } from "@/services/usb-serial";

type UsbSerialContextValue = {
  connection: UsbSerialConnection | null;
  receivedData: string;
  attachConnection: (connection: UsbSerialConnection) => void;
  disconnect: () => Promise<void>;
  sendSequence: (sequence: readonly number[]) => Promise<void>;
};

const UsbSerialContext = createContext<UsbSerialContextValue | null>(null);

export function UsbSerialProvider({ children }: PropsWithChildren) {
  const [connection, setConnection] = useState<UsbSerialConnection | null>(
    null,
  );
  const [receivedData, setReceivedData] = useState("");
  const connectionRef = useRef<UsbSerialConnection | null>(null);
  const subscriptionRef = useRef<{ remove(): void } | null>(null);

  const attachConnection = useCallback(
    (activeConnection: UsbSerialConnection) => {
      subscriptionRef.current?.remove();
      connectionRef.current = activeConnection;
      subscriptionRef.current = activeConnection.addDataListener((data) => {
        const text = Array.from(data, (byte) =>
          String.fromCharCode(byte),
        ).join("");
        if (text) {
          setReceivedData((previousData) =>
            `${previousData}${text}`.slice(-4000),
          );
        }
      });
      setReceivedData("");
      setConnection(activeConnection);
    },
    [],
  );

  const disconnect = useCallback(async () => {
    const activeConnection = connectionRef.current;
    if (!activeConnection) {
      return;
    }

    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    connectionRef.current = null;
    setConnection(null);
    setReceivedData("");
    await activeConnection.disconnect();
  }, []);

  const sendSequence = useCallback(async (sequence: readonly number[]) => {
    const activeConnection = connectionRef.current;
    if (!activeConnection) {
      throw new Error("Arduino belum terhubung.");
    }

    await activeConnection.sendSequence(sequence);
  }, []);

  useEffect(
    () => () => {
      subscriptionRef.current?.remove();
      const activeConnection = connectionRef.current;
      connectionRef.current = null;
      if (activeConnection) {
        void activeConnection
          .disconnect()
          .catch((error) =>
            console.error("Gagal menutup koneksi USB:", error),
          );
      }
    },
    [],
  );

  return (
    <UsbSerialContext.Provider
      value={{
        connection,
        receivedData,
        attachConnection,
        disconnect,
        sendSequence,
      }}
    >
      {children}
    </UsbSerialContext.Provider>
  );
}

export function useUsbSerial() {
  const context = useContext(UsbSerialContext);
  if (!context) {
    throw new Error("useUsbSerial must be used within a UsbSerialProvider");
  }
  return context;
}
