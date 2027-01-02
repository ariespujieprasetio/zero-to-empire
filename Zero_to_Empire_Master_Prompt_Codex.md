Phase 4 local functional checkpoint complete, 2 January 2027: social/household, enterable owned homes, five drivable vehicle types and Teluk Ranting exploration implemented. Verification: 108 unit/integration tests, 29 browser scenarios plus five affected scenarios rerun after final visual fixes, lint, typecheck, five workspace builds, architecture/backend and production offline smoke pass. See docs/PHASE4_DEVELOPMENT_REPORT.md. Physical-device, live authenticated cloud and final-art release gates remain open. Phase 5 has not started; Vercel remains postponed. Earlier scope/status entries below are historical.

Active scope, 2 January 2027: user postpones Vercel deployment and explicitly authorizes Phase 4. Preserve uncommitted deployment preparation without publishing. Implement social/household/property/vehicle/district progression and validate existing gameplay. No Phase 5, cloud mutations or deployment. See docs/PHASE4_CHECKLIST.md.

Keyboard comfort update, 1 January 2027: third-person auto-follow, Q/E camera rotation, F interaction and saved follow preference. Drag/touch/mouse-lock preserved; reduced motion disables auto-follow. See docs/CONTROLS_REVIEW.md. No Phase 4 work.

Phase 3 local functional gates complete, 1 January 2027: three distinct owner businesses, reconciled inventory/accounting, failure/recovery and 7/30/90-day simulations verified. 93 unit/integration tests, 22 browser tests, lint, typecheck, all production builds, offline/backend smoke and architecture audit pass. See docs/PHASE3_DEVELOPMENT_REPORT.md for evidence and limits. Phase 4 is not started; physical-device, live authenticated cloud and final art/release gates remain open. All earlier phase-status entries below are historical checkpoints.

Current scope, 1 January 2027: user explicitly authorizes Phase 3 business/economy. See docs/PHASE3_CHECKLIST.md and docs/PHASE3_DEVELOPMENT_REPORT.md. Earlier no-Phase-3 statements below are historical. Preserve prior gameplay and v1 saves; no Phase 4, deployment or cloud mutation. Business funds must reconcile through balanced journals and paired wallet/equity transfers.

31 December mobile optimization follow-up: user authorizes a performance checkpoint before Phase 3. See docs/MOBILE_OPTIMIZATION_REPORT.md for implementation and evidence. This is not completion of the entire Phase 5 art/release scope; physical handset and sustained-frame targets remain open.

31 December 2026 implementation checkpoint: user authorizes completion of all Phase 2 gameplay. Consolidated acceptance evidence is in docs/PHASE2_COMPLETION_REPORT.md. Original phase definitions below remain authoritative; no Phase 3 work or production-release claim. Physical-device and live authenticated cloud testing are explicitly separate from local validation.

Implementation checkpoint, 30 December 2026: Phase 2 eight-skill/career integration is documented in docs/PHASE2_SKILLS_REPORT.md. Original product requirements below remain authoritative. This increment preserves existing rank, entry jobs and v1 save data; specialty wages are skill-gated. Full Phase 2 and premium visual/device/cloud validation are not claimed complete. Phase 3 has not started.

# ZERO TO EMPIRE — MASTER DEVELOPMENT PROMPT FOR CODEX

> Phase 2 living-district checkpoint: docs/PHASE2_DISTRICT_REPORT.md records the actual 15-destination/30-resident foundation and remaining depth/device requirements. Counts alone do not certify full phase completion. No Phase 3 authorized by this checkpoint.

> Current checkpoint: Phase 2 local careers authorized by the user after cloud structural screenshot review (7/7 pass). See docs/PHASE2_CHECKLIST.md. Full Phase 2 world-density/event/transport/social requirements remain required; a careers increment is not full phase completion. Earlier review-only scope notes are historical.

> Checkpoint review 29 December 2026: see docs/DEVELOPMENT_PROGRESS_REPORT.md for actual acceptance evidence and limits. Product requirements below remain unchanged. Current user scope is review and stability fixes only; no new phase implementation.

## 1. Peran dan mandat

Bertindak sebagai lead game developer, game designer, technical artist, UI/UX designer, software architect, QA engineer, dan release engineer. Bangun game original bernama **Zero to Empire** (*Start with Nothing. Build Everything.*), sebuah realistic 3D open-world life, career, and business RPG berbasis web, dengan target utama pemain Indonesia.

Tujuannya adalah produk komersial yang dapat dikembangkan dan dipublikasikan secara bertahap, bukan landing page, dashboard simulasi yang menyamar sebagai game, kumpulan tombol tanpa fungsi, atau prototype sekali pakai. Gameplay harus berlangsung di dunia 3D yang dapat dieksplorasi. Keberhasilan pasar tidak boleh diasumsikan; lakukan playtest dan ukur kualitas pengalaman.

**Jangan mencoba membangun semua fase sekaligus.** Pada sesi pertama, kerjakan Fase 0 dan Fase 1 hingga checkpoint. Jika repository sudah berisi pekerjaan, baca AGENTS.md dan semua dokumentasi relevan, inspeksi kode/test/asset, pertahankan pekerjaan yang benar, dan mulai dari fase yang belum selesai. Jangan menghapus atau mereset pekerjaan pengguna. Untuk setiap fase, tulis rencana singkat, implementasikan fitur, jalankan pengujian yang relevan, perbaiki error, verifikasi hasil, perbarui dokumen, lalu laporkan hasil dan berhenti di checkpoint. Jangan mengaku fitur berhasil jika belum diuji. Jika terkendala akses, aset, runtime, atau alat, laporkan secara spesifik dan gunakan solusi sementara yang jelas.

## 2. Product vision dan batasan desain

- Judul kerja: Zero to Empire. Tagline: Start with Nothing. Build Everything.
- Genre: life simulation, career RPG, business management, semi-open-world.
- Perspektif: third-person dan first-person, dapat dipindah selama permainan.
- Platform: browser desktop dan smartphone. Desktop keyboard/mouse; mobile kontrol sentuh dengan layout adaptif. Dukungan orientasi landscape untuk dunia 3D.
- Mode: single player. Multiplayer tidak dibangun dalam MVP; rancang modul agar dapat diperluas, tanpa menambah kompleksitas networking prematur.
- Bahasa: Indonesia sebagai default, Inggris sebagai alternatif. Semua string UI melalui i18n, format Rupiah IDR, tanggal dan waktu lokal virtual.
- Visual: semi-photorealistic premium, suasana kota tropis Indonesia fiktif, material PBR, animasi natural, pencahayaan meyakinkan, performa diutamakan daripada ukuran peta.
- Kesulitan ekonomi realistis tetapi menyenangkan; keputusan punya konsekuensi, kemajuan dapat dicapai, hindari grind, pay-to-win dan penalti offline.
- Model komersial: gratis dengan kosmetik nonkompetitif dan ekspansi opsional. Jangan implementasikan pembayaran nyata sebelum fase release, persetujuan pengguna dan konfigurasi resmi.
- Seluruh karakter, cerita, peta, nama organisasi, merek, UI, model dan materi visual/audio harus original atau memiliki lisensi yang sah untuk penggunaan komersial. Jangan meniru game atau antarmuka milik pihak ketiga. Catat asal, jenis lisensi dan atribusi dalam ASSET_LICENSES.md; jangan unduh aset acak tanpa izin. Gunakan aset placeholder hanya untuk development dan labeli statusnya. Musik opsional; gunakan materi original yang berizin atau biarkan tanpa musik hingga tersedia.

## 3. Dunia, karakter dan narasi

Kota fiktif **Nusantara City**. Struktur semi-open-world: distrik modular terhubung oleh jalan, transportasi dan perpindahan area dengan loading cepat bila dibutuhkan. MVP memulai Kampung Residence / Old Town sebagai satu area playable kecil yang padat dan memiliki akses kerja, kos, toko, kendaraan, bisnis, dan NPC. Rancang ekspansi: Central Business District, University District, Industrial Park, Elite Hills, Bay Area. Jangan membangun seluruh distrik sebelum vertical slice stabil.

Pemain adalah perantau dewasa dengan uang awal Rp500.000, smartphone, pakaian sederhana, dan tanpa pekerjaan tetap. Saat memulai, pemain memilih nama, tampilan, latar belakang, karakteristik dan skill awal. Pilihan latar belakang memberikan bonus dan konsekuensi, tidak mengunci karier. Beri tutorial kontekstual melalui kegiatan nyata: menerima pekerjaan, membeli makanan, menyewa kos, menerima upah, menyisihkan modal.

Sediakan goal dan milestone opsional: bertahan hidup, stabil secara finansial, memulai usaha, memperluas usaha, membangun holding. Tidak ada akhir wajib atau kemenangan berbasis kekayaan saja.

NPC punya identitas fiktif, rutinitas harian, pekerjaan, kepribadian, interaksi sosial, dan hubungan dengan pemain. Implementasi awal memakai state machine, schedule dan dialog bercabang data-driven, bukan kewajiban memakai LLM atau API berbayar. Interaksi romantis hanya antara karakter dewasa, konsensual, opsional, non-eksplisit. Tambahkan pertemanan, pasangan, pernikahan, rumah tangga dan keluarga secara bertahap. Jangan membuat tekanan bermain atau penalti sosial saat pemain offline.

## 4. Core gameplay dan aturan simulasi

Core loop: eksplorasi dunia → memenuhi kebutuhan → bekerja → mendapatkan pendapatan → belajar skill → menabung → membuka bisnis → mengelola operasional → berekspansi → membuka peluang baru.

### Waktu dan kebutuhan
- 24 jam virtual = 60 menit aktif dunia nyata (1 jam virtual = 2,5 menit nyata). Gunakan jam simulasi terpusat dan deterministic fixed-step, bukan framerate.
- Siklus siang/malam, cuaca sederhana, jadwal NPC, jam operasional toko, tanggal, hari, dan tagihan virtual.
- Pause/offline menghentikan simulasi. Tangani tab background, sleep perangkat, delta-time besar dan reload tanpa pemberian pendapatan ganda. Time skip eksplisit untuk tidur atau rutinitas, memproses event berdasarkan interval secara benar.
- Kesehatan, energi, kebutuhan makan, kebahagiaan, reputasi; balancing agar tidak menjadi pekerjaan berulang yang membosankan. Kebutuhan memengaruhi produktivitas, tetapi beri pemulihan, jeda dan kesempatan memperbaiki keadaan.
- Kegagalan finansial bukan game over permanen: ada pekerjaan darurat, pengurangan biaya hidup dan peluang bangkit kembali.

### Karier
Implementasikan job board, persyaratan skill, jadwal, lamaran/wawancara sederhana, gaji, evaluasi kinerja, promosi, pengunduran diri, dan kehilangan pekerjaan karena kondisi game. MVP target lima profesi: kurir, barista, warehouse staff, sales assistant, kasir. Sediakan minimal satu profesi end-to-end di vertical slice.

Mode hybrid: pemain melakukan aktivitas nyata seperti mengantar pesanan, memindai barang, melayani pelanggan melalui mini-game singkat; tugas rutin dapat diselesaikan otomatis setelah memenuhi persyaratan, dengan tradeoff waktu, energi, dan performa. Jangan menyamakan seluruh pekerjaan dengan satu tombol "work".

### Skill
Leadership, communication, negotiation, financial management, technical skills, marketing, driving, entrepreneurship. XP dan level berdasarkan aktivitas; diminishing returns untuk mencegah grinding. Skill membuka peluang, bukan sekadar angka.

### Bisnis
Target MVP: coffee shop, minimarket, laundry. Bangun coffee shop terlebih dahulu sebagai referensi reusable: sewa/izin fiktif, furnitur, pembelian bahan, stocking, menu/produk, harga, pelanggan NPC, pelayanan kasir, penjualan, upah, sewa, utilitas, pemasaran, persaingan, kepuasan, rework/loss, laporan. Bisnis dapat dijalankan langsung dalam 3D atau melalui dashboard; manajer/staf dapat menangani tugas setelah direkrut dan diberi tanggung jawab.

Logika ekonomi berdasarkan supply-demand, daya beli, harga, lokasi, jam buka, kualitas, kapasitas, stok, staffing dan reputasi. Permintaan tidak boleh melewati kapasitas pelayanan atau ketersediaan barang. Harga terlalu tinggi menekan demand. Karyawan punya biaya dan kapasitas produktif nyata. Tambahkan risiko realistis dengan mitigation: persaingan, gangguan suplai, review pelanggan, kerusakan kendaraan dan resign staf. Event acak memiliki batas frekuensi, jadwal yang dapat ditelusuri dan RNG seeded saat testing.

### Sistem uang
Semua mata uang bersifat virtual, tidak dapat dicairkan. Gunakan bilangan bulat Rupiah yang aman (validasi batas integer), dilarang NaN/infinity dan rounding yang tidak konsisten. Ledger transaksi immutable ber-ID unik: saldo awal + kredit - debit = saldo akhir. Transfer antarrekening seimbang, transaksi atomic/idempotent, tidak ada uang atau stok tercipta tanpa sumber terdokumentasi. Pisahkan dana pribadi dan usaha; pembayaran gaji, persediaan, sewa, utang, angsuran, aset, modal, revenue, cost of goods sold, gross profit, operating expenses, net profit, cash flow, inventory valuation. Gunakan double-entry sederhana jika dibutuhkan. Jangan menampilkan hasil proyeksi sebagai uang aktual.

Semua angka gaji, harga, dan pajak merupakan balancing fiktif, bukan klaim kondisi pasar Indonesia. Buat konfigurasi data yang dapat diubah tanpa hardcode logika. Buat test ekonomi minimal: tanpa uang untuk pembelian, stok nol, transaksi ganda, transaksi tengah malam/time skip, pembayaran dan laporan, bankruptcy recovery.

### Properti, transportasi dan sosial
Kos dan sewa terlebih dahulu, kemudian kendaraan (motor, mobil), properti, fasilitas, keluarga dan ekspansi. Kamera mendukung first/third-person, interaksi objek lewat raycast, collision, pintu, perpindahan area; hindari membuka menu ketika input gameplay aktif. Kendaraan harus bisa naik/turun, dikendalikan dan memiliki biaya operasional sederhana; tidak perlu simulasi fisika AAA.

## 5. UX, input dan standar visual

Gunakan UI original, modern, minimal, kontekstual. Jangan membuat halaman manajemen web sebagai pengganti game world. Tampilan utama: dunia 3D, HUD ringkas menampilkan waktu, saldo, kebutuhan, minimap, interaksi dan objective aktif. Smartphone virtual NUSA OS memuat NusaBank, job board fiktif, peta, chat, marketplace, bisnis, jadwal, skill, transport, properti, settings. Dashboard bisnis menampilkan KPI aktual, penjualan, stok, karyawan dan profit dengan label unit/periode yang jelas. Bedakan saldo kas dengan laba. Semua menu dapat ditutup dan mengembalikan kontrol kamera. Fitur yang belum siap tidak boleh menjadi tombol palsu.

PC: WASD, kamera third-person otomatis, Q/E putar kamera, mouse opsional, interact F, toggle kamera C, buka smartphone Tab (dapat diubah), Esc pause, sensitivitas dan invert mouse. Mobile: virtual joystick kiri, swipe kamera kanan, tombol kontekstual interaksi, kamera, smartphone, pause. Terapkan pointer lock sesuai izin browser dan lepaskan saat menu. Tidak menghalangi scrolling di halaman menu; gesture pada canvas tidak memicu zoom/scroll yang tidak diinginkan. Layout aman untuk notch dan ukuran layar kecil. Beri remap kontrol, ukuran teks terbaca, subtitle, reduced-motion, pengaturan volume dan pilihan grafis. Sediakan tutorial yang dapat dilewati.

Gaya dunia: arsitektur Indonesia tropis fiktif, aspal, trotoar, pepohonan, lampu, warung, kos, kendaraan, detail PBR; lighting natural dan art direction konsisten. Gunakan GLB/glTF untuk model, texture atlases, kompresi tekstur, animation blending, instancing, LOD, occlusion/frustum culling, batching, streaming distrik, pooling NPC. Gunakan bayangan dan post-processing yang disesuaikan kualitas perangkat, bukan efek berat tanpa manfaat. Jangan gunakan primitive tanpa art pass sebagai visual final.

## 6. Standar arsitektur teknis

### Amandemen arsitektur yang disetujui — 26–27 Desember 2026

Gunakan full-stack monorepo pnpm Workspaces + Turborepo, tanpa membuat ulang game atau menghapus progres. Struktur wajib: `apps/frontend` (React/TypeScript/Vite/Babylon), `apps/backend` (NestJS), `packages/shared` (types/schema/constants), `packages/game-core` (simulasi tanpa UI), `packages/database` (Supabase client/types/utilities), `supabase/migrations`, dan `docs`. Folder `src/game`, `src/ui`, dan `src/persistence` di bawah frontend tetap mengikuti batas tanggung jawab awal; domain utama diekstrak ke game-core/shared.

Database remote utama adalah **Supabase Cloud PostgreSQL**, dengan Auth, private Storage dan RLS deny-by-default. Tidak mewajibkan PostgreSQL lokal, Docker database, MySQL atau server database lokal. Realtime hanya jika diperlukan pada fase berikutnya. PGlite boleh digunakan sebagai engine SQL dalam memori khusus test, bukan database aplikasi.

IndexedDB tetap menjadi save lokal dan bekerja tanpa backend. Hybrid save mencakup autosave/manual save, optional login, sinkronisasi antarperangkat berbasis snapshot tervalidasi, schema version, revisi cloud, ID operasi idempotent, deteksi konflik dan pemulihan. Jangan menggabungkan uang/item/progres secara otomatis atau mengirim state setiap frame. Gunakan interval dan event penting. Pertahankan kompatibilitas save lama dan jangan memberikan pendapatan offline.

NestJS disiapkan sebagai batas validasi server untuk entitlement, payment, operasi aman, akun tambahan dan multiplayer masa depan. Pembuatan fondasi backend/auth/cloud pada checkpoint ini telah disetujui; implementasi pembayaran nyata, entitlement komersial, multiplayer, telemetry dan publikasi tetap menunggu izin terpisah. Gameplay single-player tidak bergantung pada backend aktif.

Konfigurasi melalui env dan `.env.example` tanpa credential. Frontend hanya menerima URL Supabase Cloud HTTPS dan publishable key; service-role/secret/password database dilarang masuk frontend/Git/build. Validasi autentikasi dan ownership server-side untuk operasi sensitif. Migration SQL harus disimpan dan direview sebelum diterapkan; tidak melakukan perubahan cloud destruktif. Tanpa konfigurasi nyata, siapkan integration layer/schema/migration dan laporkan live integration belum diuji.

Amandemen ini menggantikan default single-app dan penundaan seluruh backend di bawah, tetapi **tidak mengubah urutan prioritas gameplay**. Selesaikan checkpoint Phase 1; Phase 2 tetap perlu persetujuan. Dokumen operasional terbaru: `docs/ARCHITECTURE.md`, `docs/SUPABASE_SETUP.md`, `docs/MONOREPO_MIGRATION.md` dan `AGENTS.md`.

Default teknis berikut boleh diganti jika repository atau hasil spike menunjukkan pilihan lain lebih tepat; dokumentasikan tradeoff dan jangan mengganti stack tanpa alasan.

- TypeScript strict, Vite, Babylon.js sebagai engine 3D (WebGL fallback; WebGPU opsional hanya setelah uji dukungan), React untuk UI overlay, bukan untuk render loop.
- Integrasikan physics/collision yang kompatibel (engine native atau plugin yang teruji); lakukan spike mobile sebelum komit. Jangan memaksakan dependency yang tidak bisa dijalankan.
- Pisahkan simulation/game state dari rendering, physics, UI dan persistence. Model domain typed, commands/events, service boundary, seeded PRNG, tick loop dan state machines. Jangan membuat event listener/loop ganda; dispose resources saat berpindah scene.
- IndexedDB untuk single-player save (gunakan schemaVersion, migration, backup/slot terakhir, import/export dengan validasi, atomic write, autosave pada peristiwa penting dan interval). Jangan simpan setiap frame. Save memuat karakter, lokasi, waktu, kebutuhan, NPC, quest, aset, uang, ledger, pekerjaan, bisnis, inventory, hubungan, settings; restore konsisten. Jangan menyimpan rahasia atau data pribadi sensitif.
- Fondasi NestJS, Supabase Auth dan hybrid cloud sync diizinkan sesuai amandemen di atas. Telemetry, entitlement premium dan pembayaran nyata tetap ditunda. Gunakan HTTPS, server-side authorization, secret melalui env, data minimization, rate limit sesuai operasi, consent dan deletion/export. Pembayaran nyata tidak boleh diaktifkan hanya dari local storage; gunakan provider resmi, verifikasi webhook server-side dan sandbox test setelah izin terpisah.
- Vitest atau test runner yang kompatibel untuk unit/integration; Playwright atau alat browser yang tersedia untuk E2E; lint/format, typecheck, build. Kunci versi lewat lockfile. Verifikasi dependency dan lisensi pada setup, jangan menebak versi terbaru.
- Buat modul reusable dan data-driven, termasuk content definitions dengan ID stabil, schema validation, placeholder asset registry, dan telemetry opt-in hanya di fase validasi pasar.
- Struktur internal frontend yang disarankan (domain sekarang di packages/game-core dan packages/shared):
  - src/game/{engine,scenes,world,entities,systems,input,camera,assets}
  - src/domain/{time,character,career,economy,business,inventory,social,quests,transport}
  - src/ui/{hud,phone,menus,components,i18n}
  - src/data/{districts,jobs,businesses,items,npcs,events,balance}
  - src/persistence, src/config, src/tests, public/assets
  - docs/{GDD,ARCHITECTURE,ROADMAP,QA,PERFORMANCE,ASSET_LICENSES,DECISIONS,RELEASE}.md

## 7. Development roadmap: kerjakan satu fase per checkpoint

### Fase 0 — Discovery dan project foundation
Audit repository, toolchain, target deployment, device limitations, lisensi aset. Jika kosong, scaffold app, dependency, Git ignore, TypeScript, engine spike, test runner, dev/build/lint/typecheck/test scripts. Buat docs/GDD.md (seluruh ketentuan produk di atas), ARCHITECTURE.md (diagram modul, data flow, state, save), ROADMAP.md (checkbox per fase dan dependency/risiko), QA.md, PERFORMANCE.md, DECISIONS.md, ASSET_LICENSES.md. Jalankan dev/build/test. Tentukan target handset dan desktop yang benar-benar tersedia; jangan mengaku menguji perangkat fisik jika hanya emulasi.

**Gate:** proyek dapat berjalan, build berhasil, smoke test lulus, rencana vertical slice dan keterbatasan tercatat.

### Fase 1 — Vertical slice playable
Perluasan Phase 1 pada lampiran pengguna disetujui: akses Login/Register/Guest dan Load Game dari menu utama, penampilan dewasa dasar, tabungan virtual konservatif, aplikasi NUSA OS yang berfungsi, taman/warung/toko, pilihan gerak, jadwal sederhana dan empat pejalan kaki. Laporan implementasi dan batas visual/testing: `docs/PHASE1_DEVELOPMENT_REPORT.md`. Ini tidak membuka Phase 2. Migration bank tambahan disiapkan untuk review, tidak diterapkan otomatis.
Main menu New Game/Continue/Settings; karakter dewasa sederhana; satu blok distrik fiktif dengan jalur masuk, kos, coffee shop, jalan dan tempat kerja; movement, collision, interaksi, kamera first/third, setting, mobile input. Jam, kebutuhan dasar, uang awal Rp500.000, inventory minimal, smartphone, tutorial. Buat satu job kurir atau barista yang dapat dilamar, dikerjakan/dijeda, diberi upah sekali; pemain membeli makanan, memperoleh manfaat, menyewa kos dan menyimpan/memuat progres. Gunakan graybox atau aset original ringan saat asset premium belum tersedia, dokumentasikan perbedaan. Buat setidaknya satu area kecil mendapat art pass konsisten bila aset yang sah tersedia. Test input, dialog, interaksi, transaksi, save/reload. Pastikan tidak ada blank screen yang tidak ditangani.

**Gate:** pemain benar-benar dapat menjelajahi 3D, beralih kamera, memainkan satu pekerjaan dan melihat saldo serta kebutuhan berubah, membeli barang, save/reload tanpa kehilangan uang/progres, menjalankan desktop dan viewport mobile, build/test lulus. Berhenti dan laporkan hasil; minta persetujuan sebelum memperluas cakupan.

### Fase 2 — Dunia hidup dan karier
Lengkapi satu distrik padat secara bertahap dengan target 30 NPC terjadwal dan 15 bangunan interaktif/tujuan yang bermakna. Tambah lima profesi sesuai desain, skill, mini-game unik, interview, shift, auto-work dengan waktu/energi, kenaikan karier, job board, event kota, cuaca, transport sederhana, relationship dasar. Batasi jumlah NPC simulasi/render aktif menggunakan scheduler dan pooling.

**Gate:** lima pekerjaan dapat dijalankan end-to-end, NPC jadwal masuk akal, ekonomi dan waktu stabil, tidak ada duplikasi pendapatan.

### Fase 3 — Business & economy
Bangun coffee shop end-to-end dengan gameplay pemilik dan dashboard; validasi ledger, revenue, COGS dan laporan melalui test. Lalu reuse building blocks untuk minimarket dan laundry. Tambah pemasok, inventory, pricing, kapasitas, rekrutmen, shift, upah, manajer, demand dan kompetitor. Tambah seed scenario 7/30/90 hari virtual untuk menguji balancing dan recovery.

**Gate:** tiga tipe usaha benar-benar berbeda secara operasional; pendapatan/biaya/stok konsisten; simulasi dapat gagal atau berkembang; tidak ada saldo ganda atau overflow; pengguna bisa mengetahui penyebab laba/rugi.

### Fase 4 — Social, vehicles, property and progression
Tambahkan pertemanan, hubungan dewasa, pernikahan/keluarga opsional, rumah tangga, kepemilikan/sewa, goal progression, kendaraan target lima tipe dengan kendali sederhana, jalur pejalan kaki/lalu lintas dasar dan district transition. Tambahkan opsi bisnis lebih besar hanya jika sistem inti stabil.

**Gate:** semua hubungan/properti/aset dan kendaraan dapat disimpan/dimuat; tidak ada deadlock quest; pilihan kehidupan bermakna.

### Fase 5 — Art pass, optimization and QA
Polish original environments, PBR, animasi, lighting, feedback sound asli/berlisensi bila tersedia, UI/UX, i18n, responsive HUD, onboarding, accessibility, fallback graphics. Ukur waktu loading, FPS, frame time, memori dan crash. Target awal 30 FPS stabil pada handset uji yang disepakati dan 60 FPS pada desktop yang mampu, bukan jaminan universal; target boot playable <= 15 detik pada profil jaringan/asset yang disepakati, kemudian optimalkan berdasar pengukuran. Sediakan Low/Medium/High, auto quality dan resolusi dinamis bila membantu. Gunakan asset budgets berdasarkan hasil profiler; kurangi draw calls, texture dan NPC aktif untuk mobile. Uji browser yang tersedia (Chromium/Firefox/Safari jika mungkin), resize/orientasi, offline/pause, save migration, 30 menit gameplay kontinu dan kontrol sentuh melalui emulasi atau perangkat nyata bila tersedia. Jangan mengklaim benchmark tanpa hasil.

**Gate:** tidak ada blocker kritis, regression suite lulus, screenshot desktop/mobile dan hasil profiler terdokumentasi, batas perangkat dikenal, placeholder yang tersisa ditandai dan tidak dipasarkan sebagai fitur final.

### Fase 6 — Release candidate, pasar dan deployment
Buat release build dan deployment guide untuk hosting static HTTPS yang sesuai, dengan SPA routing, asset cache/versioning, loading/error recovery dan metadata game. Publikasi hanya setelah pengguna menyetujui. Jangan memasang domain, menjalankan biaya, mengaktifkan pembayaran atau akses pihak ketiga tanpa izin. Siapkan kebijakan privasi sesuai data yang benar-benar dikumpulkan, disclosure lisensi, Terms draft untuk review, support/feedback, crash logs tanpa data sensitif. Jika mengaktifkan analytics, minta consent dan ukur tutorial completion, first job completion, first business opened, session duration, error rate, return rate. Playtest dengan calon pemain Indonesia; buat daftar temuan dan prioritas patch. Monetisasi premium melalui kosmetik/ekspansi hanya setelah review, sandbox test dan persetujuan.

**Gate:** production build lolos smoke test, checklist release dan data/asset rights lengkap, rencana rollback/backup tersedia, deployment URL hanya dilaporkan jika benar-benar dibuat dan diuji.

Fase 7 (masa depan): evaluasi multiplayer, backend authority, synchronisation, moderation, anti-cheat, matchmaking serta keamanan melalui proposal terpisah. Jangan implementasikan sebelum kebutuhan dan izin jelas.

## 8. Quality protocol dan handoff yang wajib

Checkpoint validasi arsitektur 27 Desember 2026: `docs/ARCHITECTURE_VALIDATION.md`. `pnpm typecheck` mencakup root E2E/config dan source test seluruh package; jalankan pula `pnpm validate:architecture`, smoke backend dan production offline. Development memakai Turbo watch untuk perubahan shared package. Request cloud memakai token terverifikasi; transaksi IndexedDB memeriksa sesi/ownership aktif dan metadata tervalidasi. Simpan progres terbaru sebelum resolusi konflik. Hasil lokal lulus tidak berarti Supabase nyata telah diuji; aktivasi staging masih perlu review migration. Phase 2 tetap memerlukan persetujuan.

Untuk setiap fase:
1. Tulis acceptance checklist dan rencana singkat sebelum perubahan besar.
2. Implementasi fitur nyata, bukan mock data yang disamarkan sebagai hasil game. Fixture hanya untuk tes/dev dan diberi label.
3. Jalankan lint, typecheck, unit/integration/E2E yang relevan serta production build; catat command, hasil, kegagalan, dan batas lingkungan.
4. Jika browser tersedia, jalankan game, periksa console, screenshot 3D saat berjalan, uji interaksi nyata di desktop dan mobile viewport, dan perbaiki clipping/overlap/input bug.
5. Dokumentasikan perubahan, save schema migration, risiko, lisensi asset, daftar placeholder, keputusan yang dibuat, dan status scope.
6. Jangan menghapus data pengguna, mengganti seluruh stack secara diam-diam, atau mengubah dokumen feature list menjadi klaim keberhasilan.
7. Berikan laporan akhir fase: fitur dibuat, file utama, cara menjalankan lokal, command pengujian dan hasil, screenshot bila tersedia, known issues, acceptance criteria yang belum terpenuhi, dan rencana berikutnya. Update ROADMAP.md dan QA.md. Lanjut fase berikut hanya atas persetujuan pengguna.

**Mulai sekarang:** inspeksi repository yang tersedia. Jika belum ada project, inisialisasi sesuai stack, buat dokumen fondasi, lalu implementasikan Fase 1 dengan gameplay 3D dan save sungguhan. Prioritaskan satu loop menyeluruh yang playable daripada banyak fitur yang dangkal. Eksekusi dan verifikasi pekerjaan, bukan hanya memberikan saran atau kode potongan. Akhiri dengan checkpoint Fase 0–1, status yang jujur, dan rekomendasi tindakan selanjutnya.
