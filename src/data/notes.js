export const FEATURED_NOTES = [
  {
    id: "tower-stack-minigame",
    date: "January 2027",
    tag: "Mini-Games",
    title: "Game baru: Tower Stack (3D-styled)",
    summary:
      "Menambahkan mini-game ringan Tower Stack berbasis Canvas 2D bergaya 3D isometrik tanpa dependency tambahan, lengkap dengan efek Perfect, dukungan sentuh/Space, dan leaderboard.",
  },
  {
    id: "notes-pagination-and-live-clock",
    date: "December 2026",
    tag: "UI & UX",
    title: "Pagination Notes (6 per halaman) & jam lokal di Home",
    summary:
      "Halaman /notes kini dibagi menjadi 6 catatan per halaman beserta navigasi angka, transisi tombol Back disamakan dengan menu lain, ejaan bahasa Indonesia dirapikan, dan halaman utama menampilkan hari, tanggal, tahun, serta jam sesuai zona waktu pengunjung.",
  },
  {
    id: "v1-vercel-and-mobile-polish",
    date: "December 2026",
    tag: "Release v1",
    title: "Deploy v1 di Vercel & perbaikan tampilan HP",
    summary:
      "Versi 1 resmi di-deploy melalui Vercel. Isi /privacy diselaraskan (Vercel, Google Fonts, tautan eksternal, & email), serta jarak antarjudul, scroll margin header fixed, padding mini-game, dan tombol Leaderboard disesuaikan agar tidak menumpuk di layar ponsel.",
  },
  {
    id: "calendar-legend-and-privacy-scroll",
    date: "December 2026",
    tag: "UI & UX",
    title: "Keterangan tanggal kalender & scroll penuh di Privacy",
    summary:
      "Menambahkan keterangan singkat di atas kalender tentang arti tanggal bertanda hitam/terang, serta mengubah halaman /privacy menjadi model slide scroll per judul seperti /about tanpa mencampurkan isi antarbagian.",
  },
  {
    id: "hybrid-home-and-arcade",
    date: "December 2026",
    tag: "Home & Arcade",
    title: "Pola hybrid halaman depan & menu /arcade",
    summary:
      "Hero halaman depan dibuat lebih tenang dengan tombol game terbaru dan akses ke Arcade. Daftar lengkap mini-game dipindahkan ke halaman baru /arcade, sementara 3 game terbaru tetap tampil di bawah fold.",
  },
  {
    id: "antigravity-build-credit",
    date: "December 2026",
    tag: "Credits",
    title: "Pembaruan kredit pembuatan (Gemini AI & Antigravity)",
    summary:
      "Menambahkan Antigravity bersama Gemini AI pada bagian Build Note di halaman utama, proyek Personal Website di /work, dan Build & Credits di /privacy.",
  },
  {
    id: "dynamic-calendar-and-grid",
    date: "December 2026",
    tag: "Home",
    title: "Kalender dinamis & grid arsip lebih rapi",
    summary:
      "Kalender kini otomatis mengikuti tanggal entri, dilengkapi tombol geser rentang bulan (‹ / ›), serta grid kartu arsip disesuaikan agar tetap seimbang saat jumlah mini-game bertambah.",
  },
  {
    id: "transition-blink-fix",
    date: "December 2026",
    tag: "UI & Motion",
    title: "Hapus blink merah saat pindah menu",
    summary:
      "Mengaktifkan TransitionProvider tanpa overlay loading merah agar perpindahan antarhalaman terasa lebih halus, cepat, dan otomatis kembali ke atas.",
  },
  {
    id: "minigames-leaderboard-fixes",
    date: "December 2026",
    tag: "Mini-Games",
    title: "Perbaikan leaderboard Minesweeper & bug game",
    summary:
      "Minesweeper kini mengurutkan dan menampilkan Best Time, modal nama Wall Game tidak tertutup footer, Snake tahan input arah cepat, Chess memperbaiki timer bot & tampilan bidak tertangkap, dan Checkers ditambah deteksi menang + multi-jump.",
  },
  {
    id: "core-bugs-and-404-fix",
    date: "December 2026",
    tag: "Bug Fixes",
    title: "Perbaikan 404, footer ganda, & key duplikat",
    summary:
      "Menyesuaikan kontras teks halaman 404, mengarahkan slug /daily tidak valid ke 404, menghilangkan footer ganda di halaman game, serta merapikan duplicate key pada daftar Notes.",
  },
  {
    id: "cleanup-seo-privacy-sync",
    date: "December 2026",
    tag: "SEO & Cleanup",
    title: "Pembersihan CSS, SEO dasar, & sinkronisasi Privacy",
    summary:
      "Menghapus selector CSS mati, menambahkan favicon & meta Open Graph di index.html, memperbaiki typo di About, menyelaraskan halaman Privacy dengan penggunaan localStorage, dan memperbarui README.",
  },
  {
    id: "dashboard-language-fix",
    date: "December 2026",
    tag: "Language",
    title: "Perbaikan bahasa di semua dashboard",
    summary:
      "Semua dashboard menggunakan bahasa Inggris. Hanya Notes yang masih berbahasa Indonesia.",
  },
  {
    id: "home-mobile-fix",
    date: "December 2026",
    tag: "Mobile",
    title: "Perbaikan halaman utama",
    summary:
      "Optimasi tata letak agar nyaman saat dibuka dengan ponsel.",
  },
  {
    id: "shop-maintenance-mode",
    date: "December 2026",
    tag: "Shop",
    title: "Halaman /shop masuk mode perbaikan",
    summary:
      "Katalog sementara diganti tampilan sedang dalam perbaikan dengan akses kembali ke beranda dan Notes.",
  },
  {
    id: "notes-route-and-motion",
    date: "December 2026",
    tag: "UI & Motion",
    title: "Migrasi /newsletter ke /notes + transisi halaman",
    summary:
      "Form newsletter diganti log update singkat tanpa tautan detail, tombol kembali ditambahkan, dan transisi usePageTransition disamakan dengan menu lain.",
  },
  {
    id: "blog-link-cleanup",
    date: "December 2026",
    tag: "Navigation",
    title: "Pembersihan tautan /blog yang tidak aktif",
    summary:
      "Tombol dan referensi /blog pada bagian artikel diarahkan ulang atau dirapikan agar tidak mengarah ke route mati.",
  },
  {
    id: "notfound-export-fix",
    date: "December 2026",
    tag: "Routing",
    title: "Perbaikan export NotFound & fallback 404",
    summary:
      "Menyelesaikan error default/named export pada NotFound.jsx sehingga route nonaktif seperti /admin tampil konsisten.",
  },
  {
    id: "static-data-transition",
    date: "December 2026",
    tag: "Architecture",
    title: "Peralihan ke arsip statis tanpa backend",
    summary:
      "Menghapus ketergantungan Supabase dan panel admin agar perawatan konten lebih ringan lewat file lokal.",
  },
];