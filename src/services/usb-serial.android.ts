import { NativeModules } from "react-native";

import {
  type UsbSerialConnection,
  type UsbSerialDevice,
} from "@/services/usb-serial";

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
    async sendData(data) {
      if (data.length === 0) {
        throw new Error("Tidak ada angka notasi untuk dikirim.");
      }

      const hexData = data
        .map((value) => {
          if (!Number.isInteger(value) || value < 0 || value > 255) {
            throw new RangeError(`Nilai serial di luar rentang byte: ${value}`);
          }
          return value.toString(16).padStart(2, "0");
        })
        .join("");
      await serial.send(hexData);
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
