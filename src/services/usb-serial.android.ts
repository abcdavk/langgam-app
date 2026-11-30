import {
  Parity,
  UsbSerialManager,
} from "react-native-usb-serialport-for-android";

import type {
  UsbSerialConnection,
  UsbSerialDevice,
} from "@/services/usb-serial";

export const isUsbSerialAvailable = true;

export function listUsbDevices(): Promise<UsbSerialDevice[]> {
  return UsbSerialManager.list();
}

export function requestUsbPermission(deviceId: number): Promise<boolean> {
  return UsbSerialManager.tryRequestPermission(deviceId);
}

export async function connectUsbDevice(
  deviceId: number,
  baudRate: number,
): Promise<UsbSerialConnection> {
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
