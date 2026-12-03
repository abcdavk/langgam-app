export interface UsbSerialDevice {
  readonly deviceId: number;
  readonly vendorId: number;
  readonly productId: number;
}

export interface UsbSerialSubscription {
  remove(): void;
}

export interface UsbSerialConnection {
  readonly deviceId: number;
  addDataListener(listener: (data: Uint8Array) => void): UsbSerialSubscription;
  sendSequence(sequence: readonly number[]): Promise<void>;
  disconnect(): Promise<void>;
}

export const isUsbSerialAvailable = false;

function createUnavailableError() {
  return new Error("USB serial hanya tersedia di Android.");
}

export async function listUsbDevices(): Promise<UsbSerialDevice[]> {
  throw createUnavailableError();
}

export async function requestUsbPermission(
  _deviceId: number,
): Promise<boolean> {
  throw createUnavailableError();
}

export async function connectUsbDevice(
  _deviceId: number,
  _baudRate: number,
): Promise<UsbSerialConnection> {
  throw createUnavailableError();
}
