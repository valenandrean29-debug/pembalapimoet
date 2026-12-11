# Analisis Color Palette & Tipografi

> Analisis visual dari gambar referensi. Hex dan nama font di bawah adalah estimasi dari raster, bukan nilai token asli dari file desain.

## Arah visual

Gaya keseluruhan terasa seperti **cozy arcade**: hangat, ceria, ramah, dan sedikit retro. Pixel art dipakai sebagai aksen karakter, lintasan, dan ornamen. Teks UI tetap memakai bentuk huruf yang halus dan mudah dibaca. Kontras utama berasal dari tinta cokelat gelap di atas latar krem, dengan coral, kuning, hijau, dan biru sebagai aksen.

## Color palette

| Peran | Estimasi | Pemakaian |
|---|---|---|
| Krem hangat | `#FFF8EF` | Latar utama halaman |
| Putih gading | `#FFFCF5` | Awan, permukaan kartu, bidang terang |
| Cokelat tinta | `#382B26` | Judul, teks utama, outline ilustrasi |
| Cokelat sekunder | `#5A4035` | Teks pendukung, detail bayangan |
| Coral utama | `#F18475` | Tombol utama, aksen logo, highlight judul |
| Coral bayangan | `#A95243` | Sisi/bayangan tombol bergaya arcade |
| Kuning madu | `#F4CC70` | Tab aktif, kilau, aksen kecil |
| Hijau rumput | `#AFCF7F` | Padang rumput dan kartu fitur pertama |
| Hijau dedaunan | `#67965A` | Semak, daun, kontras vegetasi |
| Biru langit | `#A9D7EA` | Langit dan latar kartu ilustrasi |
| Peach lintasan | `#DFA16B` | Jalur balapan |
| Cokelat lintasan | `#744737` | Pinggiran jalur dan garis finish |
| Hijau pucat kartu | `#F0F4DD` | Latar kartu “Balapan dengan teman” |
| Kuning pucat kartu | `#FFF0CC` | Latar kartu “Tambah lirik” |

### Proporsi warna

- Gunakan krem sebagai bidang terbesar agar layar terasa ringan.
- Cokelat gelap menjadi warna teks dan outline utama; hindari hitam pekat.
- Coral dan kuning dipakai sebagai aksen fokus, terutama tombol dan state aktif.
- Hijau dan biru lebih banyak berada pada ilustrasi, bukan bidang UI yang dominan.
- Hindari gradient mencolok. Jika perlu tekstur, pakai butiran/paper grain yang sangat tipis.

## Tipografi

Jenis font persis tidak dapat dipastikan hanya dari gambar. Gunakan satu keluarga sans-serif bulat untuk seluruh antarmuka agar konsisten, halus, dan mudah dibaca. Tipografi tidak memakai font pixel, arcade mono, atau font display yang menyerupai pixel.

| Tingkat | Karakter visual | Rekomendasi implementasi |
|---|---|---|
| Judul hero | Sans-serif bulat, besar, tebal, sama keluarga dengan judul kartu | `Nunito`, weight `800` |
| Logo | Sans-serif bulat, sangat tebal, rapat | `Nunito`, weight `900`; beri warna coral pada “Imoet” |
| Navigasi | Sans-serif bulat, tebal, jelas | `Nunito`, weight `800` |
| Judul kartu | Sans-serif bulat dan tebal | `Nunito`, weight `800–900` |
| Deskripsi dan tombol | Sans-serif bersih, ukuran nyaman dibaca | `Nunito`, weight `700–800` |
| Label kecil | Sans-serif ringkas dan jelas | `Nunito`, weight `700–800`; tracking boleh sedikit lebih lebar |

### Skala tipografi desktop

- Judul hero: `72–82px`, line-height sekitar `1.0–1.08`, warna cokelat tinta; frasa penutup dapat memakai coral.
- Navigasi: `20–24px`, weight `800`.
- Judul kartu: `30–34px`, weight `800–900`.
- Deskripsi: `20–23px`, line-height `1.35–1.5`.
- Tombol: `20–24px`, weight `900`.
- Label kecil: `12–15px`, tracking sedikit lebih lebar.

### Aturan keterbacaan

- Jangan gunakan font pixel, bitmap, atau arcade mono pada elemen teks mana pun.
- Gunakan keluarga Nunito untuk tagline, logo, navigasi, judul kartu, deskripsi, tombol, dan label.
- Teks utama harus tetap kontras tinggi di atas krem.
- Pertahankan line-height judul yang rapat, tetapi jangan sampai baris huruf saling menyentuh.
- Di layar kecil, kurangi ukuran judul secara responsif dan pertahankan pemenggalan frasa yang alami.

## Bentuk komponen

- Tab aktif berwarna kuning madu dengan radius sedang dan bayangan kecil.
- Tombol coral memakai teks gading tebal, outline cokelat, dan bayangan offset pendek seperti tombol arcade.
- Kartu fitur memakai latar hijau pucat atau kuning pucat, outline cokelat, sudut pixel-stepped yang lembut, dan ilustrasi kecil.
- Gunakan bayangan berwarna cokelat transparan, bukan bayangan hitam atau glow.

## Aturan ilustrasi

- Gunakan pixel art sebagai aksen visual yang halus; hindari tampilan 8-bit kasar, blok besar, dan bentuk yang terlalu geometris.
- Ilustrasi utama harus terasa lembut dan detail: kontur bersih, sudut membulat, shading tipis, tekstur ringan, dan ekspresi karakter yang jelas.
- Pertahankan palet hangat pada ilustrasi: outline cokelat, bidang krem, coral, kuning madu, hijau sage, serta biru muda.
- Untuk ikon kartu, gunakan ilustrasi vektor atau raster dengan detail yang cukup pada ukuran kartu. Jangan sederhanakan objek menjadi siluet kotak.
- Pertahankan komposisi referensi dan ruang kosong di sekeliling aset; jangan menambahkan teks atau elemen UI ke dalam ilustrasi.

## Token CSS awal

```css
:root {
  --color-canvas: #fff8ef;
  --color-surface: #fffcf5;
  --color-ink: #382b26;
  --color-ink-soft: #5a4035;
  --color-coral: #f18475;
  --color-coral-shadow: #a95243;
  --color-honey: #f4cc70;
  --color-grass: #afcf7f;
  --color-leaf: #67965a;
  --color-sky: #a9d7ea;
  --color-track: #dfa16b;
  --color-card-green: #f0f4dd;
  --color-card-yellow: #fff0cc;

  --font-display: "Nunito", sans-serif;
  --font-ui: "Nunito", sans-serif;
}
```
