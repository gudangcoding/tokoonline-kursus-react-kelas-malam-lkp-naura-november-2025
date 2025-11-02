# Toko Online — Expo Router + Redux Toolkit + Axios

Proyek aplikasi toko online berbasis Expo Router, Redux Toolkit, dan Axios yang terhubung dengan API Laravel di `http://tokoonline.test/api`. Fokus pada arsitektur bersih, komponen UI reusable, dan pengalaman pengguna yang mulus.

## Ringkasan
- Stack: `Expo`, `Expo Router`, `Redux Toolkit`, `React Redux`, `Axios`
- UI: `@expo/vector-icons`, `expo-linear-gradient`, `react-native-safe-area-context`
- Storage: `expo-secure-store` (token), `@react-native-async-storage/async-storage` (data non-sensitif)
- Target API: `http://tokoonline.test/api` (docs: `http://tokoonline.test/docs/api#/`)

## Prasyarat
- Node.js LTS dan npm
- Expo CLI atau gunakan `npm run` skrip
- Emulator Android/iOS atau Expo Go untuk perangkat

## Instalasi
- Clone atau buka folder proyek, lalu jalankan:
```
npm install
npm install --legacy-peer-deps expo-router react-redux @reduxjs/toolkit axios \
  expo-linear-gradient expo-secure-store @react-native-async-storage/async-storage \
  react-native-safe-area-context

npx expo install react-dom react-native-web
```

## Menjalankan
- Pengembangan:
```
npm start       # pilih platform Android/iOS/Web
npm run android # jalankan di Android
npm run ios     # jalankan di iOS (macOS)
npm run web     # jalankan di Web
```

## Struktur Proyek
```
tokoonline/
├── app/                     # Expo Router (file-based routing)
│   ├── _layout.js           # Root layout + Provider
│   ├── index.js             # Beranda
│   └── auth/
│       └── login.js         # Layar login
├── src/
│   ├── components/
│   │   ├── common/          # Button, Input, Card, Header, SearchBar, dll.
│   │   └── forms/           # LoginForm, dll.
│   ├── constants/           # theme.js, api.js
│   ├── hooks/               # redux hooks
│   ├── screens/             # (placeholder) struktur layar
│   ├── services/            # api.js (Axios), errorHandler.js
│   ├── store/               # index.js (store), slices/*
│   └── utils/               # helpers.js, storage.js
├── index.js                 # entry: expo-router/entry
├── app.json                 # konfigurasi Expo (plugin expo-router)
└── package.json
```

## 10 Tahap Development

1) Setup Proyek & Dependensi
- Inisialisasi proyek Expo dan instal: `expo-router`, `@reduxjs/toolkit`, `react-redux`, `axios`, `@expo/vector-icons`, `expo-linear-gradient`, `expo-secure-store`, `@react-native-async-storage/async-storage`, `react-native-safe-area-context`.
- Tambahkan dukungan web: `react-dom`, `react-native-web`.
- Konfigurasi `app.json` untuk plugin `expo-router` dan skema aplikasi.

2) Struktur Proyek Bersih
- Buat folder `app/` untuk routing; `src/` berisi `components`, `constants`, `hooks`, `services`, `store`, `utils`.
- Pisahkan UI reusable dan logika bisnis agar mudah dirawat.

3) Integrasi Expo Router
- Ubah entry di `index.js` menjadi `import 'expo-router/entry'`.
- Tambahkan `app/_layout.js` untuk membungkus aplikasi dengan `Redux Provider` dan `SafeAreaProvider`.
- Definisikan rute awal: beranda (`app/index.js`) dan login (`app/auth/login.js`).

4) Setup Redux Store & Slices
- `src/store/index.js`: konfigurasi store dengan slice `auth`, `products`, `cart`, `user`.
- `src/store/slices/*`: thunks untuk login/register, produk, keranjang, user profile, alamat, dll.
- `src/hooks/redux.js`: `useAppDispatch`, `useAppSelector`, dan hooks per-slice.

5) Lapis API Service (Axios)
- `src/services/api.js`: instance Axios dengan baseURL, timeout, dan headers dari `src/constants/api.js`.
- Interceptor request: inject `Authorization: Bearer <token>` dari `secureStorage`.
- Interceptor response: refresh token saat `401` lalu retry request.
- Metode endpoint: `auth`, `products`, `cart`, `orders`, `user`, `wishlist`, `reviews`.

6) Komponen UI Reusable
- `src/components/common/*`:
  - `Button`: varian `primary/secondary/outline/ghost`, ukuran, loading, gradient.
  - `Input`: label, error, icon kiri/kanan, toggle password.
  - `Card`: varian `outlined/elevated`, padding dan shadow.
  - `Loading`: indikator loading + `SkeletonLoader` untuk UX.
  - `Header`: judul, subtitle, ikon kiri/kanan, safe area.
  - `SearchBar`: pencarian dengan debounce dan tombol clear.
  - `Badge`: status/count dengan varian/posisi.
  - `ProductCard`: gambar, diskon, favorit, add-to-cart.

7) Navigasi & Rute Dasar
- `app/index.js`: Beranda dengan header, search, dan daftar produk mock.
- `app/auth/login.js`: Layar login, dispatch `loginUser`, handle error, redirect saat sukses.

8) Autentikasi & Penyimpanan Token
- `authSlice`: thunks `loginUser`, `registerUser`, `logoutUser`, `checkAuthStatus`.
- `src/utils/storage.js`: `secureStorage` untuk token, `storage` (AsyncStorage) untuk data umum.
- Alur: login -> simpan token -> fetch profile -> set state `auth`.

9) Layar Produk, Keranjang, Checkout
- Produk: `fetchProducts`, `fetchProductDetail`, `fetchCategories`, `searchProducts`.
- Detail produk: varian, ulasan, rekomendasi.
- Keranjang: `addToCart`, `updateQuantity`, `removeFromCart`, sinkronisasi server.
- Checkout: alamat, metode pembayaran (sesuai API), pembuatan order.

10) Testing & Optimisasi
- Error handling: `errorHandler.js` dengan tipe error dan pesan ramah pengguna.
- UX: skeleton loading, empty states, retryable errors.
- Performa: memoization, kurangi re-render, list virtualization bila diperlukan.
- Build & QA: jalankan pada Android/iOS/Web, cek kompatibilitas.

## Integrasi API Laravel
- Konfigurasi: `src/constants/api.js`
  - `API_CONFIG.BASE_URL` = `http://tokoonline.test/api`
  - `API_ENDPOINTS` menyederhanakan path endpoint
- Contoh login:
```js
import { apiService } from '../src/services/api';

await apiService.auth.login(email, password);
```
- Dokumentasi API: `http://tokoonline.test/docs/api#/`

## State Management
- Slice utama: `auth`, `products`, `cart`, `user`.
- Selektor & dispatch via hooks di `src/hooks/redux.js`.

## Komponen & Tema
- Tema: `src/constants/theme.js` (warna, tipografi, spacing, radius, shadows, layout).
- Reusable components diekspor dari `src/components/common/index.js`.

## Tips Pengembangan
- Gunakan `expo-router` untuk navigasi file-based dan pemisahan fitur.
- Simpan token di `SecureStore`, data non-sensitif di `AsyncStorage`.
- Pastikan error dari API diparse via `errorHandler.js` untuk UX konsisten.
- Tambahkan rute lanjut: `app/products/[id].js`, `app/cart/index.js`, `app/orders/index.js`.

## License
Internal use. Jangan menambahkan header lisensi kecuali diminta.