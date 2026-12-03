import { NativeModules } from "react-native";

import {
  type UsbSerialConnection,
  type UsbSerialDevice,
} from "@/services/usb-serial";

const MAX_SEQUENCE_CHUNK_SIZE = 32;
const MAX_SEQUENCE_SIZE = 128;

const usbSerialModule: typeof import("react-native-usb-serialport-for-android") | null =
  NativeModules.UsbSerialportForAndroid
    // The package calls getConstants() at import time, so load it only when linked.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    ? require("react-native-usb-serialport-for-android")
    : null;

export const isUsbSerialAvailable = usbSerialModule !== null;

export function listUsbDevices(): Promise<UsbSerialDevice[]> {
  return getUsbSerialModule().UsbSerialManager.list();
}

export function requestUsbPermission(deviceId: number): Promise<boolean> {
  return getUsbSerialModule().UsbSerialManager.tryRequestPermission(deviceId);
}

export async function connectUsbDevice(
  deviceId: number,
  baudRate: number,
): Promise<UsbSerialConnection> {
  const { Parity, UsbSerialManager } = getUsbSerialModule();
  const serial = await UsbSerialManager.open(deviceId, {
    baudRate,
    dataBits: 8,
    parity: Parity.None,
    stopBits: 1,
  });

  return {
    deviceId,
    addDataListener(listener) {
      return serial.onReceived(({ data }) => {
        const bytes = new Uint8Array(data.length / 2);
        for (let index = 0; index < data.length; index += 2) {
          bytes[index / 2] = Number.parseInt(data.slice(index, index + 2), 16);
        }
        listener(bytes);
      });
    },
    async sendSequence(sequence) {
      if (sequence.length === 0) {
        throw new Error("Tidak ada angka notasi untuk dikirim.");
      }

      if (sequence.length > MAX_SEQUENCE_SIZE) {
        throw new RangeError(
          `Urutan maksimal ${MAX_SEQUENCE_SIZE} angka untuk satu permainan.`,
        );
      }

      for (const value of sequence) {
        if (!Number.isInteger(value) || value < 1 || value > 7) {
          throw new RangeError(
            `Nilai urutan harus berupa angka bulat dari 1 sampai 7: ${value}`,
          );
        }
      }

      for (
        let offset = 0;
        offset < sequence.length;
        offset += MAX_SEQUENCE_CHUNK_SIZE
      ) {
        const chunk = sequence.slice(
          offset,
          offset + MAX_SEQUENCE_CHUNK_SIZE,
        );
        const command = offset === 0 ? "sequence" : "seqappend";
        const line = `${command} "${chunk.join(",")}"\n`;
        await serial.send(encodeAsciiAsHex(line));
      }

      await serial.send(encodeAsciiAsHex("seqplay\n"));
    },
    async disconnect() {
      await serial.close();
    },
  };
}

function getUsbSerialModule() {
  if (!usbSerialModule) {
    throw new Error(
      "USB serial requires an Android build that includes the USB serial module.",
    );
  }

  return usbSerialModule;
}

function encodeAsciiAsHex(text: string) {
  return Array.from(text, (character) =>
    character.charCodeAt(0).toString(16).padStart(2, "0"),
  ).join("");
}
