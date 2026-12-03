# Langgam

![App Icon](/assets/images/icon-circular.png)

Langgam adalah aplikasi mobile untuk membaca dan mengedit notasi gamelan dengan mudah, atau hubungkan dengan Arduino [Langgamed](https://github.com/abcdavk/langgamed) untuk berlatih!

Aplikasi ditargetkan khusus untuk **Android**.

## Untuk Pengembang

### Via Expo Go

1. Instal dependensi

   ```bash
   npm install
   npm run postinstall
   ```

2. Jalankan aplikasi

   ```bash
   npx expo start
   ```

Opsi untuk menjalankan aplikasi selama pengembangan:

- [Build pengembangan](https://docs.expo.dev/develop/development-builds/introduction/)
- [Emulator Android](https://docs.expo.dev/workflow/android-studio-emulator/)
- [Simulator iOS](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

### Via usb debugging

> **Sebelum memulai**
> Metode ini memerlukan:
>
> - JDK 17
> - Android SDK
> - Android Platform Tools
>
> ---
>
> Pada folder `android` buat file bernama `local.properties`
> Lalu isi dengan
>
> ```
> sdk.dir=C:/Users/(USERNAME)/AppData/Local/Android/Sdk
> ```
>
> Ganti `(USERNAME)` sesuai dengan workspace mu.

Metode ini digunakan jika diperlukan debugging pada fitur yang berkaitan native android (USB Serial).

```
npm run android
```

**Variant:**

1. Debug mode

   ```bash
   npx expo run:android --variant debug
   ```

2. Debug Optimized

   ```bash
   npx expo run:android --variant debugOptimized
   ```

3. Release

   ```bash
   npx expo run:android --variant release
   ```

### Build local

```
eas build --local
```

Hanya mendukung macOS dan Linux

### Build dengan server Expo

```
expo build
```

## Serial USB (Arduino Uno R3)

Serial USB didukung di Android menggunakan kabel USB OTG. Fitur ini memerlukan build pengembangan native; Expo Go, iOS, dan web tidak didukung. Build aplikasi Android dengan `npx expo run:android` atau build pengembangan EAS, lalu gunakan tab **Hubungkan** untuk memindai board dan memberikan izin akses USB.

Koneksi menggunakan baud rate 9600. Karena itu, sketch Arduino harus menginisialisasi serial dengan `Serial.begin(9600)` dan mengirim data menggunakan `Serial.print` atau `Serial.println`.

Data yang di upload dari aplikasi ke Arduino berupa array angka, sehingga Arduino tidak memerlukan pemrosesan tambahan yang memberatkan sistem. Properti `id`, `title`, `createdAt` dan `lyrics`, serta `chords.position` diabaikan.

Dari:

```json
//...
"chords": [
  {
    "position": 0,
    "name": "6"
  },
  {
    "position": 4,
    "name": "5"
  },
  {
    "position": 5,
    "name": "6"
  }
]
//...
```

Menjadi:

```cpp
[6, 5, 6]
```

## Penyimpanan lagu dan format JSON

Aplikasi menyimpan daftar lagu dalam file `songs.json` berversi yang dapat dibaca manusia, di direktori dokumen privat aplikasi. Build web menggunakan penyimpanan lokal browser. Lagu disimpan sebelum perubahan ditampilkan dalam daftar, sehingga kegagalan penyimpanan akan dilaporkan dan perubahan tidak hilang tanpa pemberitahuan.

JSON berisi `version` dan array `songs`. Setiap lagu memiliki `id`, `title`, `lyrics` dan `notes` (opsional), serta entri `chords` (opsional) yang berisi `position` karakter dan `name` kord:

```json
{
  "version": 1,
  "songs": [
    {
      "id": "song-123",
      "title": "Bengawan Solo",
      "lyrics": "Bengawan Solo\nRiwayatmu ini",
      "chords": [{ "position": 0, "name": "2" }]
    }
  ]
}
```

Posisi kord dihitung dari nol berdasarkan offset karakter dalam lirik. Setelah dikonfirmasi, mengimpor file yang valid akan menggantikan daftar lagu saat ini.

Penyimpanan privat aplikasi tidak memerlukan izin akses file yang luas. Gunakan **Ekspor JSON** untuk memilih folder melalui pemilih folder sistem, atau **Impor JSON** untuk memilih file. Di iOS, direktori dokumen aplikasi juga tersedia di aplikasi Files.

## Menyiapkan proyek baru

Jika ingin memulai dari proyek baru, jalankan:

```bash
npm run reset-project
```

Perintah ini akan memindahkan kode awal ke direktori **example** dan membuat direktori **src/app** kosong untuk memulai pengembangan.

### Langkah penyiapan lainnya

- Untuk menyiapkan ESLint, jalankan `npx expo lint` atau ikuti panduan ["Menggunakan ESLint dan Prettier"](https://docs.expo.dev/guides/using-eslint/)
- Untuk menyiapkan pengujian unit, ikuti panduan ["Pengujian unit dengan Jest"](https://docs.expo.dev/develop/unit-testing/)
- Pelajari konfigurasi TypeScript pada template ini melalui panduan ["Menggunakan TypeScript"](https://docs.expo.dev/guides/typescript/)

## Pelajari lebih lanjut

Untuk mempelajari lebih lanjut pengembangan proyek dengan Expo, kunjungi sumber berikut:

- [Dokumentasi Expo](https://docs.expo.dev/): Pelajari dasar-dasar Expo atau topik lanjutan melalui [panduan](https://docs.expo.dev/guides).
- [Tutorial Learn Expo](https://docs.expo.dev/tutorial/introduction/): Ikuti tutorial langkah demi langkah untuk membuat proyek yang berjalan di Android, iOS, dan web.

## Bergabung dengan komunitas

Bergabunglah dengan komunitas pengembang aplikasi universal.

- [Expo di GitHub](https://github.com/expo/expo): Lihat platform sumber terbuka Expo dan ikut berkontribusi.
- [Komunitas Discord](https://chat.expo.dev): Berbincang dengan pengguna Expo dan ajukan pertanyaan.
