# **<mark>JEJAK MATERIAL</mark>** 



### **DISUSUN OLEH:** 

KELOMPOK RAYAP TOKEN 

#### **ANGGOTA :** 

1. Muhammad Attala Aryasatya 109082630019 2. Arjzen Junika Imato 109082600078 

2. Arjzen Junika Imato 

3. Byan Hasyif Pulingga Nurprianto 109082600097 

4. Nail Ghazali 

   - 109082600088 

5. Tangguh Chandra Wardhana 

109082630015 

## **Telkom University Purwokerto** 

## **Purwokerto** 

**2026** 

## **DAFTAR ISI** 

|DAFTAR|ISI ........................................................................................................................................... 2|
|---|---|
|BAB I ....|.................................................................................................................................................. 4|
|PENDA|HULUAN .................................................................................................................................. 4|
|1.1|Judul/Nama Perangkat Lunak ....................................................................................... 4|
|1.2|Latar Belakang Ide Perangkat Lunak ........................................................................... 5|
|1.3|Rumusan Masalah ............................................................................................................ 7|
|1.4|Tujuan Pengembangan ................................................................................................... 7|
|1.5|Manfaat Pengembangan .............................................................................................. 10|
|1.6|Batasan Aplikasi/Software ............................................................................................ 11|
|BAB II ...|................................................................................................................................................. 13|
|METOD|OLOGI PENGEMBANGAN ................................................................................................ 13|
|2.1|Model Pengembangan Sistem ..................................................................................... 13|
|2.2|Teknologi yang digunakan ........................................................................................... 14|
|2.3|Tahap Pengembangan .................................................................................................. 15|
|BAB III ..|................................................................................................................................................. 17|
|ANALISI|S DESAIN SOFTWARE ........................................................................................................ 17|
|3.1|Analisis Kebutuhan Sistem ............................................................................................ 17|
|3.2|Perancangan Kebutuhan Sistem .................................................................................19|
|3.3|Desain Antarmuka (UI/UX) ............................................................................................ 21|
|3.4|Fitur dan Alur Kerja Sistem ........................................................................................... 22|
|BAB IV ..|................................................................................................................................................ 25|
|KESIMP|ULAN ..................................................................................................................................... 25|
|4.1|Kesimpulan ...................................................................................................................... 25|
|BAB V ...|................................................................................................................................................ 27|



2 

DAFTAR PUSTAKA ............................................................................................................................ 27 

3 

### **BAB I** 

### **PENDAHULUAN** 

#### **1.1 Judul/Nama Perangkat Lunak** 

JejakMaterial merupakan perangkat lunak berbasis web yang dirancang untuk membantu perusahaan, khususnya sektor manufaktur dan industri produksi, dalam mengelola, memantau, serta mengevaluasi penggunaan material selama proses produksi. Platform ini mengadopsi pendekatan _Material Flow Cost Accounting_ (MFCA) untuk memberikan transparansi terhadap aliran material, mulai dari bahan baku yang masuk, material yang diolah menjadi produk, hingga material yang hilang atau tidak menghasilkan nilai tambah. 

Berbeda dengan sistem pencatatan produksi konvensional yang umumnya berfokus pada jumlah produk akhir dan penggunaan bahan baku, JejakMaterial tidak hanya mencatat kuantitas material, tetapi juga mengidentifikasi potensi kehilangan material ( _material loss_ ) beserta nilai ekonomi yang ditimbulkannya. Dengan demikian, perusahaan dapat mengetahui tingkat efisiensi penggunaan material sekaligus memahami potensi kerugian finansial yang terjadi selama proses produksi. 

JejakMaterial dilengkapi dengan fitur utama berupa _Dashboard_ untuk menampilkan indikator efisiensi material, _Material Management_ untuk mengelola data bahan baku, serta pencatatan aktivitas produksi untuk memantau aliran material dan hasil produksi. Data tersebut kemudian diolah menjadi informasi mengenai konsumsi material, hasil produksi, kehilangan material, dan estimasi kerugian biaya yang disajikan melalui visualisasi serta laporan analisis. 

4 

Melalui pendekatan tersebut, JejakMaterial diposisikan sebagai platform _Industrial Sustainability & Material Efficiency_ yang bertujuan mendorong pengambilan keputusan berbasis data, meningkatkan efisiensi sumber daya, serta mendukung penerapan produksi dan konsumsi yang bertanggung jawab sesuai dengan Sustainable Development Goal (SDG) 12, khususnya target 12.2 mengenai pengelolaan dan pemanfaatan sumber daya alam secara berkelanjutan. 

#### **1.2 Latar Belakang Ide Perangkat Lunak** 

Perkembangan sektor industri dan manufaktur memiliki peran penting dalam mendorong pertumbuhan ekonomi serta memenuhi kebutuhan masyarakat. Namun, peningkatan aktivitas produksi juga diikuti oleh meningkatnya kebutuhan terhadap sumber daya alam dan material sebagai bahan baku. Penggunaan material dalam jumlah besar tanpa pengelolaan yang optimal berpotensi menimbulkan pemborosan sumber daya, peningkatan limbah, serta kerugian ekonomi bagi perusahaan. 

Salah satu permasalahan yang sering dihadapi perusahaan dalam proses produksi adalah kurangnya transparansi terhadap aliran material. Pencatatan penggunaan bahan baku umumnya masih berfokus pada jumlah material yang dibeli dan jumlah produk yang dihasilkan. Sementara itu, material yang hilang selama proses produksi, menjadi sisa produksi, atau tidak menghasilkan nilai tambah belum tentu tercatat dan dianalisis secara terintegrasi. Kondisi tersebut menyebabkan perusahaan kesulitan mengidentifikasi sumber inefisiensi dan mengetahui besarnya kerugian yang sebenarnya terjadi. 

Selain berdampak terhadap kondisi lingkungan melalui peningkatan limbah dan penggunaan sumber daya yang tidak efisien, permasalahan tersebut juga memiliki konsekuensi ekonomi. Material yang terbuang pada dasarnya merupakan bagian dari biaya produksi yang telah dikeluarkan perusahaan. Apabila kehilangan material tidak teridentifikasi secara tepat, perusahaan 

5 

berpotensi mengalami pemborosan biaya secara berulang tanpa mengetahui sumber permasalahannya. Oleh karena itu, diperlukan pendekatan yang tidak hanya berorientasi pada pengelolaan limbah, tetapi juga mampu menghubungkan aliran material dengan nilai ekonominya. 

Salah satu pendekatan yang relevan untuk mengatasi permasalahan tersebut adalah _Material Flow Cost Accounting_ (MFCA). MFCA merupakan metode yang mengintegrasikan informasi aliran material dan biaya untuk mengidentifikasi serta mengevaluasi penggunaan sumber daya dalam suatu proses produksi. Melalui pendekatan ini, material tidak hanya dipandang sebagai bahan baku yang menghasilkan produk, tetapi juga mencakup material yang menjadi kehilangan atau tidak menghasilkan nilai tambah. Dengan demikian, perusahaan dapat memahami hubungan antara efisiensi penggunaan material, biaya produksi, dan dampak lingkungan. 

Gagasan pengembangan JejakMaterial juga selaras dengan Sustainable Development Goal (SDG) 12, yaitu _Responsible Consumption and Production_ , khususnya target 12.2 yang mendorong pengelolaan dan pemanfaatan sumber daya alam secara berkelanjutan. Target tersebut menekankan pentingnya efisiensi penggunaan sumber daya dalam aktivitas ekonomi, termasuk sektor industri dan manufaktur. 

Berdasarkan permasalahan tersebut, diperlukan solusi teknologi yang mampu mengintegrasikan pencatatan, pemantauan, dan analisis aliran material dalam satu platform yang mudah digunakan. JejakMaterial dikembangkan sebagai platform digital berbasis MFCA yang memungkinkan perusahaan mencatat material masuk, konsumsi material dalam produksi, hasil produk, serta material yang hilang selama proses berlangsung. Informasi tersebut selanjutnya diolah menjadi indikator efisiensi material dan estimasi kerugian ekonomi yang dapat dipantau melalui dashboard. 

Pengembangan JejakMaterial diharapkan dapat membantu perusahaan mengidentifikasi sumber pemborosan, mengevaluasi kinerja penggunaan material, dan mengambil keputusan yang lebih tepat berdasarkan data 

6 

operasional. Dengan menghubungkan aspek ekonomi dan lingkungan dalam satu sistem, JejakMaterial diharapkan menjadi salah satu solusi teknologi berkelanjutan untuk mendorong efisiensi sumber daya serta mendukung terwujudnya praktik industri yang lebih bertanggung jawab. 

#### **1.3 Rumusan Masalah** 

Berdasarkan latar belakang yang telah diuraikan, permasalahan yang menjadi dasar pengembangan JejakMaterial dirumuskan sebagai berikut: 

1. Bagaimana menyediakan sistem pencatatan material yang terintegrasi untuk memantau aliran bahan baku sejak material masuk hingga menjadi produk akhir atau kehilangan selama proses produksi? 

2. Bagaimana mengidentifikasi dan mengukur jumlah material yang hilang ( _material loss_ ) dalam proses produksi secara sistematis? 

3. Bagaimana menghubungkan kehilangan material dengan nilai ekonomi untuk mengetahui potensi kerugian biaya yang dialami perusahaan? 

4. Bagaimana menyajikan informasi penggunaan dan efisiensi material melalui visualisasi data yang mudah dipahami untuk mendukung evaluasi kinerja produksi? 

5. Bagaimana pemanfaatan teknologi digital berbasis MFCA dapat membantu perusahaan meningkatkan efisiensi penggunaan sumber daya dan mendukung praktik produksi berkelanjutan sesuai SDG 12.2? 

#### **1.4 Tujuan Pengembangan** 

Pengembangan JejakMaterial bertujuan untuk membangun sebuah platform digital berbasis web yang dapat membantu perusahaan dalam mengelola, memantau, dan mengevaluasi penggunaan material pada setiap tahapan proses produksi melalui pendekatan _Material Flow Cost Accounting_ (MFCA). Platform ini dirancang untuk mengintegrasikan pencatatan aliran material dengan analisis efisiensi dan biaya, sehingga perusahaan tidak hanya mengetahui jumlah bahan baku yang digunakan dan produk yang dihasilkan, 

7 

tetapi juga dapat mengidentifikasi kehilangan material serta potensi kerugian ekonomi yang ditimbulkan. 

Secara khusus, tujuan pengembangan JejakMaterial dijabarkan sebagai berikut: 

**1. Membangun sistem pencatatan aliran material yang terintegrasi** 

Mengembangkan website yang memungkinkan perusahaan melakukan pencatatan dan pengelolaan data material secara terstruktur pada setiap batch produksi. Sistem ini mencakup pencatatan material input, output produk, material loss, dan material returned sehingga seluruh aliran material dapat terdokumentasi dengan baik. Melalui pencatatan tersebut, perusahaan diharapkan memiliki informasi yang lebih transparan mengenai penggunaan bahan baku selama proses produksi. 

**2. Mengembangkan sistem perhitungan dan analisis efisiensi material** Mengimplementasikan mekanisme perhitungan otomatis berdasarkan data produksi yang telah dicatat untuk menghasilkan indikator kinerja penggunaan material. Perhitungan ini bertujuan memberikan gambaran kuantitatif mengenai keseimbangan aliran material, tingkat efisiensi, serta besarnya kehilangan material dalam proses produksi. Indikator yang dikembangkan meliputi: 

- _Material Balance_ , untuk mengetahui keseimbangan antara total material yang masuk dan seluruh hasil aliran material. 

- _Material Efficiency_ , untuk mengukur proporsi material input yang berhasil dikonversi menjadi produk. 

- _Material Loss Rate_ , untuk mengetahui persentase material yang hilang dibandingkan dengan total material input. 

- _Material Loss Cost_ , untuk mengestimasi nilai kerugian ekonomi berdasarkan jumlah material yang hilang dan biaya material terkait. 

8 

#### 3. **Menyediakan dashboard pemantauan Key Performance Indicators (KPI)** 

Mengembangkan dashboard interaktif yang menyajikan informasi mengenai kinerja penggunaan material dalam bentuk ringkasan statistik, grafik, dan indikator visual. Dashboard ini bertujuan mempermudah perusahaan dalam memantau kondisi produksi, mengevaluasi efisiensi penggunaan sumber daya, serta mengidentifikasi perubahan tingkat kehilangan material dari waktu ke waktu. Untuk mendukung kebutuhan analisis yang lebih fleksibel, dashboard dilengkapi dengan filter berdasarkan periode, fasilitas produksi, material, dan batch produksi sehingga pengguna dapat memperoleh informasi sesuai dengan kebutuhan evaluasi. 

#### 4. **Menyediakan sistem pelaporan berbasis Material Flow Cost Accounting (MFCA)** 

Mengembangkan fitur laporan yang mampu menyajikan hasil pencatatan dan perhitungan aliran material secara sistematis berdasarkan pendekatan MFCA. Laporan ini mencakup informasi material input, output produk, material loss, material returned, indikator efisiensi, serta estimasi biaya kehilangan material. Selain dapat ditinjau langsung melalui website, laporan juga dirancang agar dapat diekspor dalam format PDF sehingga mempermudah dokumentasi, evaluasi internal, dan penyampaian informasi kepada pihak terkait. 

5. **Menerapkan arsitektur multi-tenant dan Role-Based Access Control (RBAC)** 

Membangun sistem dengan arsitektur _multi-tenant_ yang memungkinkan beberapa perusahaan menggunakan satu platform secara bersamaan tanpa mencampurkan data operasional masingmasing perusahaan. Setiap perusahaan memiliki lingkungan data yang terisolasi sehingga informasi material, aktivitas produksi, dan laporan 

9 

hanya dapat diakses oleh pihak yang berwenang. Selain itu, penerapan _Role-Based Access Control_ (RBAC) bertujuan mengatur hak akses pengguna berdasarkan peran dan tanggung jawabnya, sehingga pengelolaan data menjadi lebih aman, terstruktur, dan sesuai dengan kebutuhan operasional perusahaan. 

Melalui kelima tujuan tersebut, JejakMaterial diharapkan mampu menjadi solusi digital yang tidak hanya mendukung proses pencatatan produksi, tetapi juga menyediakan informasi analitis yang dapat digunakan perusahaan untuk meningkatkan efisiensi penggunaan material, mengurangi potensi kerugian ekonomi, serta mendorong pengelolaan sumber daya yang lebih bertanggung jawab. Dengan demikian, pengembangan platform ini turut berkontribusi terhadap pencapaian **SDG 12.2** , khususnya dalam mendorong pemanfaatan sumber daya alam secara efisien dan berkelanjutan. 

#### **1.5 Manfaat Pengembangan** 

Pada bagian ini, peserta memaparkan dampak positif yang akan dihasilkan dari implementasi perangkat lunak. Selaras dengan tema lomba, penjabaran manfaat dideskripsikan melalui tiga aspek utama, yaitu: 

1. Aspek Masyarakat (Society): JejakMaterial ditujukan untuk membantu pelaku industri manufaktur, khususnya staf produksi, gudang, tim lingkungan, keuangan, dan manajemen, memperoleh pencatatan material yang lebih terstruktur. Informasi kuantitas dan estimasi biaya kehilangan dapat membantu perusahaan mengidentifikasi bagian proses yang perlu dievaluasi serta mendukung pengambilan keputusan operasional. 

2. Aspek Keberlanjutan (Sustainability): Pencatatan material input, produk, sisa, dan loss dapat meningkatkan visibilitas penggunaan sumber daya di tingkat perusahaan. Informasi tersebut berpotensi mendukung upaya pencegahan kehilangan material, peningkatan efisiensi, dan identifikasi peluang pemanfaatan kembali. Kontribusi yang dituju berkaitan dengan 

10 

SDG 12.2 dan SDG 12.5. Dampak pengurangan limbah tetap perlu dibuktikan melalui data serta praktik penanganan yang nyata. 

3. Aspek Teknologi: JejakMaterial menggabungkan Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Zod, dan Recharts. Pemisahan lapisan API, service, dan repository menjaga keteraturan logika bisnis. Arsitektur multi-tenant dan pemeriksaan role di sisi server menjadi bagian utama rancangan keamanan. 

#### **1.6 Batasan Aplikasi/Software** 

#### **Ruang lingkup MVP** 

1. Website B2B untuk perusahaan manufaktur menengah di Indonesia; target pilot awal 3–5 perusahaan dengan 1–3 fasilitas per perusahaan. 

2. Pengelolaan organisasi, anggota, fasilitas, dan master material. 

3. Pencatatan batch produksi dan material flow dengan kategori INPUT, PRODUCT, LOSS, dan RETURNED. 

4. Perhitungan material balance, efisiensi material, tingkat loss, dan estimasi biaya loss dasar. 

5. Dashboard KPI, filter periode, fasilitas, material, batch, analisis MFCA, dan ekspor laporan PDF. 

6. Autentikasi, role-based access, dan isolasi data antarorganisasi (multitenant). 

7. Input data dilakukan manual melalui form; satuan dasar massa adalah kg. Konversi satuan lain harus eksplisit dan dapat ditelusuri. 

#### **Di luar ruang lingkup MVP** 

1. Integrasi ERP/MRP, mesin timbang, IoT, dan sensor real-time. 

2. AI untuk prediksi atau rekomendasi otomatis. 

3. Pelaporan resmi pemerintah, sertifikasi, maupun audit lingkungan. 

4. Perhitungan Material Footprint nasional secara otomatis. 

5. Marketplace jual-beli limbah. 

11 

MVP bukan alat sertifikasi, audit lingkungan, atau pelaporan resmi pemerintah. Definisi KPI dan perlakuan terhadap material yang diuapkan, air proses, bahan kemasan, produk samping, material returned, serta perubahan work-in-process harus disepakati berdasarkan karakteristik proses produksi. 

12 

### **BAB II** 

### **METODOLOGI PENGEMBANGAN** 

#### **2.1 Model Pengembangan Sistem** 

Pengembangan JejakMaterial menggunakan model _Agile_ dengan kerangka kerja _Scrum_ yang disederhanakan sesuai ukuran tim. _Agile_ membangun perangkat lunak secara iteratif dan inkremental, yaitu sistem dikerjakan bertahap dalam siklus pendek yang menghasilkan bagian aplikasi yang dapat didemonstrasikan dan dievaluasi (Beck dkk., 2001). _Scrum_ menyediakan _product backlog_ , _sprint_ , serta pertemuan rutin berupa _sprint planning_ , _sprint review_ , dan _retrospective_ (Schwaber & Sutherland, 2020). 

- A. Model ini dipilih karena empat alasan berikut: 

   1. Kebutuhan domain berkembang selama pengembangan. Definisi KPI dan perlakuan terhadap material _returned_ , produk samping, serta _work-in-process_ harus disepakati sesuai karakteristik proses produksi (Subbab 1.6). Model iteratif memungkinkan definisi tersebut disempurnakan tanpa mengulang seluruh pekerjaan. 

   2. Pekerjaan dapat dibagi per pekan. Pengembangan dibagi ke dalam tujuh milestone mingguan (Subbab 2.3), sehingga _sprint_ satu pekan selaras dengan pembagian tersebut dan risiko keterlambatan terdeteksi lebih awal. 

   3. Fitur memiliki urutan ketergantungan yang jelas. Pengerjaan dimulai dari penyiapan proyek, basis data dan autentikasi, organisasi dan RBAC, fasilitas dan material, _production run_ , _material flow_ , _material balance_ , analisis MFCA, dashboard dan laporan, hingga pengujian dan _deployment_ . 

   4. Masukan pengguna dapat diakomodasi. Umpan balik dari pilot 3–5 perusahaan dapat dimasukkan ke _backlog_ pada siklus berikutnya. 

13 

- B. Penerapan model tersebut dilakukan sebagai berikut: 

   - _Product backlog_ disusun dari ruang lingkup MVP pada Subbab 1.6. 

   - Setiap _sprint_ berdurasi satu pekan, diawali _sprint planning_ dan diakhiri _sprint review_ serta _retrospective_ . 

   - Kode dikelola dengan Git di GitHub memakai cabang per fitur dan _code review_ sebelum digabungkan. 

   - Pemeriksaan otomatis ( _typecheck_ , _lint_ , pengujian, dan _build_ ) dijalankan melalui CI/CD. 

   - Setiap modul dianggap selesai apabila lolos validasi input, pemeriksaan sesi, _role_ , dan _tenant_ di sisi server, serta tidak ada akses lintas _tenant_ . 

#### **2.2 Teknologi yang digunakan** 

Teknologi dipilih agar sesuai dengan kebutuhan aplikasi web _multitenant_ yang memuat perhitungan, visualisasi data, dan kontrol akses berbasis peran. Sebagian besar teknologi berbasis ekosistem JavaScript dan TypeScript, sehingga kode di sisi antarmuka dan server dapat memakai satu bahasa yang sama. 

Perangkat lunak yang digunakan: 

- TypeScript: bahasa utama dengan pengetikan statis untuk mengurangi kesalahan data, terutama pada perhitungan. 

- Next.js (App Router) dan React: membangun halaman, dashboard, form, dan rute. 

- Next.js Route Handlers / Server Actions: menyediakan API dan logika bisnis. 

- Tailwind CSS, shadcn/ui atau komponen internal, dan Lucide: antarmuka responsif dengan komponen yang konsisten. 

- Zod dan React Hook Form: validasi input di sisi klien dan server. 

14 

- PostgreSQL terkelola (misalnya Neon melalui Vercel Marketplace): hosting basis data pada tahap MVP. 

- Drizzle ORM dan Drizzle Kit: skema, _query_ terketik, dan migrasi basis data. 

- Better Auth: login, sesi, dan autentikasi kata sandi. 

- Recharts: grafik KPI dan tren pada dashboard. 

- Bun: instalasi dependensi, skrip, pengujian, dan _build_ . 

- Docker dan Docker Compose: menjalankan basis data PostgreSQL pada lingkungan pengembangan lokal. 

- Bun Test dan Playwright: pengujian unit, integrasi, dan _end-to-end_ . 

- Vercel: hosting aplikasi Next.js pada tahap MVP, dengan _deployment_ otomatis dari repositori GitHub dan HTTPS otomatis. 

- Git dan GitHub: _version control_ , kolaborasi, dan CI/CD. 

#### **2.3 Tahap Pengembangan** 

- Pengembangan dilakukan melalui enam tahap yang berjalan iteratif dalam _sprint_ : 

1. Riset dan identifikasi masalah. Studi literatur _Material Flow Cost Accounting_ (ISO 14051) dan target SDG 12.2, observasi dan wawancara dengan pihak produksi, gudang, lingkungan, keuangan, dan manajemen, serta pemetaan solusi yang sudah ada. _Keluaran: rumusan masalah, tujuan, dan ruang lingkup (Bab I)._ 

2. Pengumpulan dan analisis kebutuhan. Merumuskan kebutuhan fungsional dan non-fungsional, peran pengguna, definisi KPI, dan perlakuan material khusus. _Keluaran: daftar kebutuhan dan product backlog._ 

3. Perancangan sistem. Menyusun arsitektur, ERD, _userflow_ , desain API, _use case diagram_ , _activity diagram_ , dan _wireframe_ . _Keluaran: dokumen rancangan teknis dan prototipe antarmuka._ 

15 

4. Implementasi. Pemrograman bertahap per milestone, mulai dari fondasi proyek dan autentikasi, organisasi dan RBAC, master data, _production run_ dan _material flow_ , mesin kalkulasi MFCA, hingga dashboard dan laporan PDF. _Keluaran: inkremen aplikasi pada setiap sprint._ 

5. Pengujian. Pengujian unit rumus MFCA dan _material balance_ , pengujian integrasi, pengujian API, pengujian E2E dengan Playwright, serta pengujian keamanan untuk isolasi _tenant_ , _role_ , dan sesi. _Keluaran: laporan pengujian dan daftar perbaikan._ 

6. Deployment dan evaluasi _. Deployment ke Vercel melalui integrasi dengan repositori GitHub, dengan migrasi basis data dijalankan sebagai langkah terpisah sebelum rilis, HTTPS, dan verifikasi backup basis data, lalu evaluasi pilot pada 3–5 perusahaan. Keluaran: MVP yang di-deploy, hasil UAT, dan roadmap pengembangan lanjutan._ 

16 

### **BAB III** 

### **ANALISIS DESAIN SOFTWARE** 

#### **3.1 Analisis Kebutuhan Sistem** 

Analisis kebutuhan disusun berdasarkan rumusan masalah dan ruang lingkup MVP pada Bab I agar sistem yang dikembangkan sesuai dengan kebutuhan pengguna akhir ( _end-user_ ). 

#### **A. Pengguna Sistem** 

JejakMaterial memiliki lima peran pengguna dengan hak akses yang berbeda: 

- **Owner :** memiliki seluruh fitur dan pengaturan _tenant_ (perusahaan). 

- **Admin :** mengelola anggota, fasilitas, material, dan laporan. 

- **Manager :** mengakses dashboard, manajemen produksi, analisis MFCA, dan laporan. 

- **Staff :** menginput data produksi dan _material flow_ . 

- **Viewer :** melihat dashboard dan laporan. 

#### **B. Kebutuhan Fungsional** 

- Autentikasi. Pengguna dapat mendaftar, masuk, dan keluar dari sistem. 

- Organisasi dan anggota. Pengguna dapat membuat organisasi, mengelola profil perusahaan, mengundang anggota, dan menetapkan peran. 

- Fasilitas. Pengguna berwenang dapat menambah, melihat, dan memperbarui data fasilitas produksi (rencana 1–3 fasilitas per perusahaan). 

- Master material. Pengguna berwenang dapat mengelola kode, nama, satuan, dan biaya per kg material, serta menonaktifkan material yang tidak dipakai. 

17 

- _Production run_ . Pengguna dapat membuat batch produksi (fasilitas, nomor batch, nama produk, tanggal) berstatus DRAFT dan mengubahnya selama masih DRAFT. 

- _Material flow_ . Pengguna dapat mencatat aliran INPUT, PRODUCT, LOSS (disertai kategori limbah), dan RETURNED dalam kg. Harga diambil dari data server dan disimpan sebagai _snapshot_ pada saat transaksi. 

- Biaya tambahan. Pengguna dapat mencatat biaya energi, sistem, dan penanganan limbah pada batch beserta persentase alokasinya ke _loss_ . 

- _Material balance_ . Sistem menghitung selisih antara input dan seluruh output pada setiap batch. 

- Penutupan batch. Batch hanya dapat ditutup (CLOSED) apabila neraca material valid. Batch yang sudah CLOSED tidak dapat diubah tanpa mekanisme koreksi dan audit. 

- Perhitungan KPI dan analisis MFCA. Sistem menghitung efisiensi material, _loss rate_ , biaya _loss_ , dan total biaya _loss_ teralokasi. 

- Dashboard. Sistem menyajikan KPI dengan filter periode, fasilitas, material, dan batch. 

- Laporan. Pengguna dapat melihat laporan MFCA dan mengekspornya ke PDF. 

- Kontrol akses dan isolasi data. Fitur dibatasi berdasarkan peran, dan data antarorganisasi dipisahkan. 

Satuan massa dasar adalah kg. Konversi satuan lain harus dilakukan secara eksplisit dan dapat ditelusuri. 

#### **C. Kebutuhan Non-Fungsional** 

Kebutuhan non-fungsional dikelompokkan berdasarkan karakteristik kualitas produk perangkat lunak pada ISO/IEC 25010 (ISO/IEC, 2023). 

18 

- Keamanan. Kata sandi di- _hash_ oleh sistem autentikasi, sesi memakai _cookie_ aman ( _secure_ dan _HttpOnly_ ), HTTPS aktif pada produksi, dan input divalidasi dengan Zod. Pembatasan laju permintaan ( _rate limit_ ) diterapkan pada autentikasi dan _endpoint_ sensitif. 

- Kerahasiaan data. Setiap _query_ dibatasi oleh organization_id sehingga pengguna tidak dapat mengakses data perusahaan lain. _Role_ dan izin diperiksa di sisi server. 

- Akurasi dan ketertelusuran. Berat dan uang disimpan sebagai tipe NUMERIC, bukan _floating point_ . Harga transaksi disimpan sebagai _snapshot_ agar riwayat tidak berubah ketika harga master diperbarui. 

- Integritas data. Penyimpanan seluruh _flow_ dalam satu batch memakai transaksi basis data, serta _constraint_ untuk nilai nonnegatif dan persentase 0–100. 

- Kinerja. Dashboard dan laporan dimuat dalam waktu yang wajar pada volume data pilot, dengan target waktu muat yang diverifikasi saat pengujian. 

- Kemudahan penggunaan. Antarmuka konsisten, pesan kesalahan jelas, dan dapat digunakan pada laptop maupun tablet. 

- Pemeliharaan. Pemisahan lapisan API, _service_ , dan _repository_ serta pengetikan statis TypeScript memudahkan perubahan dan pengujian. 

- Skalabilitas. Penambahan perusahaan baru tidak mengubah struktur sistem karena menggunakan arsitektur _multi-tenant_ . 

- Keandalan operasional. _Backup_ dan pemulihan basis data diuji, dan _log_ tidak boleh memuat kredensial atau data sensitif. 

#### **3.2 Perancangan Kebutuhan Sistem** 

Perancangan sistem divisualisasikan melalui diagram arsitektur, _Entity Relationship Diagram_ (ERD), _Use Case Diagram_ , dan _Activity Diagram_ . Seluruh gambar disajikan pada bagian Lampiran. 

19 

#### **A. Arsitektur Sistem** 

Arsitektur sistem ditunjukkan pada bagian Lampiran. Aplikasi memakai arsitektur berlapis: permintaan dari peramban diteruskan ke _API Route Handlers_ , divalidasi dengan Zod, diperiksa sesi, _role_ , dan _tenant_ -nya, diproses oleh lapisan _service_ , lalu diakses ke PostgreSQL melalui lapisan _repository_ (Drizzle ORM). Better Auth menangani login dan sesi pengguna. 

#### **B. Rancangan Data** 

ERD ditunjukkan pada bagian Lampiran. Basis data bersifat _multitenant_ dan terdiri dari delapan tabel: _users_ , _organizations_ , _memberships_ , _facilities_ , _materials_ , _production_runs_ , _material_flow_entries_ , dan _run_costs_ . Tabel _organizations_ menjadi batas isolasi data. Satu organisasi memiliki banyak fasilitas, material, dan _production run_ , sedangkan satu _production run_ berisi banyak aliran material (INPUT, PRODUCT, LOSS, RETURNED) dan biaya tambahan. 

#### **C. Use Case Diagram** 

_Use Case Diagram_ ditunjukkan pada bagian Lampiran. Terdapat lima aktor (OWNER, ADMIN, MANAGER, STAFF, VIEWER) dan sepuluh _use case_ . Seluruh aktor harus login terlebih dahulu, dan OWNER memiliki akses ke seluruh _use case_ . Pembagian akses aktor lainnya: 

- **Admin:** mengelola anggota, fasilitas, dan master material, serta melihat dan mengekspor laporan. 

- **Staff:** membuat batch dan menginput _material flow_ . 

- **Manager:** mengelola produksi dan menutup batch, serta melihat dashboard, analisis MFCA, dan laporan. 

- **Viewer:** melihat dashboard dan laporan. 

#### **D. Activity Diagram** 

20 

_Activity Diagram_ pencatatan dan penutupan batch (pada bagian Lampiran) menggambarkan alur setelah sesi dan _role_ diperiksa: pengguna membuat _production run_ berstatus DRAFT, menginput material, mencatat produk, _loss_ , dan material yang dikembalikan, lalu sistem menghitung _material balance_ . Jika neraca belum valid, pengguna mengoreksi data. Jika valid, batch dapat ditutup menjadi CLOSED dan KPI dashboard diperbarui. 

_Activity Diagram_ analisis MFCA dan ekspor laporan (pada bagian Lampiran) menggambarkan alur pengambilan data milik organisasi pengguna, perhitungan efisiensi, _loss rate_ , dan biaya _loss_ , pengalokasian biaya tambahan bila ada, lalu penampilan hasil analisis dan ekspor laporan PDF. 

#### **3.3 Desain Antarmuka (UI/UX)** 

Desain antarmuka JejakMaterial berfokus pada kemudahan akses, tampilan yang modern dan bersih, serta inklusivitas pengguna. Pengguna utamanya adalah staf produksi, gudang, tim lingkungan, keuangan, dan manajemen yang tidak selalu terbiasa dengan istilah teknis MFCA, sehingga angka dan status dirancang agar mudah dibaca. 

Prinsip desain yang diterapkan: 

- **Kemudahan akses.** Seluruh halaman memakai tata letak yang sama: menu samping yang dikelompokkan ( _Overview_ , _Material Operations_ , _Analysis_ , _Reporting_ , _Administration_ ), bilah atas berisi pemilih perusahaan dan periode serta penanda _role_ , dan area konten dengan judul, deskripsi singkat, serta tombol aksi utama. Setiap halaman diawali kartu ringkasan, dilanjutkan filter, lalu tabel atau grafik. 

- **Estetika modern.** Tata letak berbasis kartu dengan ruang kosong yang cukup, menu samping hijau tua dan aksen hijau yang merepresentasikan keberlanjutan, serta tipografi yang jelas. 

21 

- **Inklusivitas.** Status data dibedakan dengan label teks dan ikon, tidak hanya warna (misalnya _Active_ , _Low Stock_ , _Validated_ , _Critical_ ). Ukuran huruf dan tombol dibuat cukup besar, dan setiap halaman memuat deskripsi singkat fungsinya. 

- **Penyesuaian menu berdasarkan peran.** Menu yang tidak dapat diakses suatu peran disembunyikan, sementara pembatasan sebenarnya tetap dilakukan di sisi server. 

Rancangan antarmuka mencakup sembilan halaman utama, yaitu _Dashboard_ , _Material Management_ , _Material Movements_ , _Production Management_ , _Material Balance_ , _Material Flow & Loss Analysis_ , _MFCA Analysis_ , _Reports_ , dan _Settings & User Management_ . Seluruh tampilannya ditunjukkan pada bagian Lampiran, dan seluruh angka pada gambar merupakan data ilustrasi. 

#### **3.4 Fitur dan Alur Kerja Sistem** 

ejakMaterial membantu perusahaan mencatat aliran material, menemukan kehilangan, dan menyatakannya dalam nilai rupiah yang mudah dipahami manajemen. 

#### **A. Fitur Utama** 

- **Multi-tenant dan akses berbasis peran.** Setiap perusahaan hanya dapat melihat datanya sendiri, dan fitur yang tersedia mengikuti peran pengguna (OWNER, ADMIN, MANAGER, STAFF, VIEWER). 

- **Pencatatan batch dan** **_material flow_ .** Pengguna membuat batch berstatus DRAFT, lalu mencatat aliran INPUT, PRODUCT, LOSS, dan RETURNED dalam kg. Harga diambil dari data server dan disimpan sebagai _snapshot_ . 

- **Biaya tambahan.** Biaya energi, sistem, dan penanganan limbah dicatat beserta persentase alokasinya ke _loss_ . 

22 

- **_Material balance_ .** Sistem menghitung selisih antara input dan seluruh output. Batch hanya dapat ditutup (CLOSED) apabila neraca valid. 

- **KPI dan analisis MFCA.** Sistem menghitung efisiensi material, _loss rate_ , dan biaya _loss_ secara otomatis. 

- **Dashboard dan laporan.** KPI ditampilkan dalam kartu dan grafik dengan filter, dan hasil analisis dapat diekspor ke PDF. 

#### **B. Rumus Perhitungan** 

- Selisih _material balance_ = Input − Product − Loss − Returned 

- _Material efficiency_ = (Product ÷ Input) × 100% 

- _Material loss rate_ = (Loss ÷ Input) × 100% 

- _Material loss cost_ = Σ (jumlah Loss × biaya per kg) 

- Total biaya _loss_ teralokasi = _material loss cost_ + biaya tambahan × persentase alokasi ke _loss_ 

_Contoh:_ input 1.000 kg, produk baik 800 kg, _loss_ 200 kg, harga Rp25.000/kg. Selisih = 0 kg (seimbang), efisiensi = 80%, _loss rate_ = 20%, dan _loss cost_ = 200 × Rp25.000 = **Rp5.000.000** . 

Material RETURNED dihitung dalam neraca tetapi tidak dihitung sebagai _loss_ . Definisi untuk produk samping, material yang dipakai ulang, dan perubahan _work-in-process_ disesuaikan dengan proses produksi masing-masing (Subbab 1.6). 

#### **C. Alur Kerja Penggunaan** 

1. Pengguna login, membuat organisasi, lalu ADMIN atau OWNER menambahkan fasilitas dan material. 

2. STAFF atau MANAGER membuat batch dan menginput material, produk baik, _loss_ , dan material yang dikembalikan. 

3. Sistem menghitung _material balance_ , dan pengguna mengoreksi data bila ada selisih. 

23 

4. MANAGER atau OWNER menutup batch, menjalankan analisis MFCA, dan melihat dashboard. 

5. Pengguna mengekspor laporan PDF untuk evaluasi manajemen. 

24 

### **BAB IV** 

### **KESIMPULAN** 

#### **4.1 Kesimpulan** 

Berdasarkan hasil analisis dan perancangan, JejakMaterial dirancang sebagai platform web berbasis _Material Flow Cost Accounting_ (MFCA) yang membantu perusahaan manufaktur mencatat aliran material, mengidentifikasi kehilangan, dan menyatakannya dalam nilai rupiah. Sistem mencakup pencatatan batch dan _material flow_ (INPUT, PRODUCT, LOSS, RETURNED), perhitungan _material balance_ , efisiensi material, _loss rate_ , dan biaya _loss_ , dashboard KPI, analisis MFCA, serta ekspor laporan PDF. Arsitektur _multi-tenant_ dan _role-based access control_ menjaga data setiap perusahaan tetap terpisah. 

Rancangan ini menjawab permasalahan dan tujuan pada Bab I: 

- Pencatatan material yang tersebar diganti dengan pencatatan terstruktur per batch dan fasilitas. 

- Kehilangan material dapat diidentifikasi melalui _material balance_ , karena batch hanya dapat ditutup apabila neraca valid. 

- Kehilangan material dinyatakan dalam rupiah melalui perhitungan biaya _loss_ dan alokasi biaya tambahan. 

- Informasi efisiensi disajikan dalam dashboard dan laporan yang mudah ditinjau manajemen. 

Keunggulan JejakMaterial antara lain: 

- Berfokus pada pencegahan kehilangan material sejak aliran masuk, bukan hanya pengelolaan limbah. 

- Menghubungkan jumlah material dengan nilai ekonominya sehingga mudah dipahami pengambil keputusan. 

- Berlandaskan pendekatan MFCA yang memiliki standar internasional (ISO 14051). 

25 

- Mendukung banyak perusahaan dalam satu platform dengan data yang terisolasi. 

- Dibangun dengan teknologi modern dan arsitektur berlapis sehingga mudah dipelihara dan dikembangkan. 

Dalam jangka panjang, penggunaan JejakMaterial berpotensi membantu industri mengurangi pemborosan material dan biaya produksi, sehingga mendukung pemanfaatan sumber daya yang lebih efisien sebagaimana dituju oleh SDG 12.2. Dampak ini bersifat tidak langsung bagi masyarakat, yaitu melalui industri yang lebih hemat sumber daya, lebih sedikit limbah, dan lebih berkelanjutan. Data operasional yang terstruktur juga dapat menjadi dasar analisis efisiensi sumber daya yang lebih luas. 

Perlu diingat bahwa pada tahap ini JejakMaterial masih berupa rancangan MVP, sehingga keberhasilannya di lapangan perlu dibuktikan melalui pengujian dan pilot pada perusahaan manufaktur. MVP juga bukan alat sertifikasi, audit lingkungan, atau pelaporan resmi pemerintah. Pengembangan selanjutnya dapat mencakup integrasi dengan sistem ERP, mesin timbang, dan sensor _real-time_ , serta analisis berbasis kecerdasan buatan. 

26 

### **BAB V** 

### **DAFTAR PUSTAKA** 

- Beck, K., Beedle, M., van Bennekum, A., dkk. (2001). _Manifesto for Agile Software Development_ . https://agilemanifesto.org 

- International Organization for Standardization. (2011). _ISO 14051:2011 Environmental management — Material flow cost accounting — General framework_ . ISO. 

- ISO/IEC. (2023). _ISO/IEC 25010:2023 Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model_ . ISO/IEC. 

- Schwaber, K., & Sutherland, J. (2020). _The Scrum Guide_ . https://scrumguides.org 

- United Nations. (2015). _Transforming our world: The 2030 Agenda for Sustainable Development_ (A/RES/70/1). United Nations. 

27 

#### **LAMPIRAN-LAMPIRAN** 



<!-- Start of picture text -->
Peramban Stszem RejakMaterial<br>pengguna UC-01 Kelola<br>OWNER eganisati dan<br>profit pershan<br>Next.js UI (App<br>Router) UC-402 Keloln<br>anggota dan<br>eudangan<br>API Route<br>Handlers UC-03 Keiula<br>/api/v1 fesilitas<br>ADMIN<br>UC-04 Kelola<br>Better Auth Validasi input (Zod) master material<br>login dan sesi<br>UC-05 Buat dan<br>Otorisasi STAFF ohah prosductionne<br>tenant dan role<br>DC-06 Input<br>materiul florw<br>Services<br>production,<br>MFCA, reports UC-07 Tutup<br>MANAGER pruduction nm<br>Repositories UC-08 Lilat<br>Drizzle ORM daséuned KPt<br>UXC-09 Lihat<br>analisis MFCA<br>VIEWER<br>PostgreSQL<br>UC-10 Lihat dan<br>elapor Inpomn<br>POF<br>Lampiran  1 Arsitektur sistem<br><!-- End of picture text -->



<!-- Start of picture text -->
Lampiran  2 Use Case Diagram<br><!-- End of picture text -->

28 



<!-- Start of picture text -->
podactin rot Ligin san tuts<br>alao perve mer Procaction<br>Saal rle dan temat vantt<br>lrant mef?<br>Been proocstion<br>Artt d0s run<br>onéterlai Thow<br>harys mis hath, puha<br>pauatle tirgpai<br>(mah m DRAFT)<br>Dkmk 40L 4044 Hiung wrarethim kmnt re bisa 401 aa400 INPUT tisaezput mutrtékntigh ig<br>Caler POOUCT<br>rttrgmatenm LOSS dengan<br>Jamnat koun s dan RETURNED<br>Catat tarye<br>landatian<br>japsiorats<br>Acio lpwntutar usiafutuadInhih<br>peta tun_camta?<br>Sttem validal<br>iepué (Zont)<br>tunlbeg<br>eutesa tuleve<br>Askustan Mepe<br>liaya tontatan<br>lang kda bupa<br>tos leralctau<br>Timpptkan setoh<br>tae KPt Eninboird han meta trotal<br>duna bith<br>dtcian 4221 Tuue tuiht<br>Satam Saporan<br>MECA dan urtue Tirgee satage:<br>pte DRAT<br><!-- End of picture text -->

_Lampiran  3 Activity Diagram analisis MFCA dan ekspor laporan_ 

_Lampiran  4 Activity Diagram pencatatan dan penutupan batch_ 

29 



<!-- Start of picture text -->
ORGANIZATIONS<br>URERS<br>s000g ii PK axo Bente Aoth vandtue<br>arire nenve vente<br>H<br>mil ahlems<br>丰 tizseitassptr ürcatod _at<br>MEMBERSHP! FACHITHES<br>e mid id<br>inganicaion iad nk mid ugarintion_àd<br>snig unar_id FK vaichur suate<br>n OWNER, ADMIN MANAGUR, STAFE, VIEWE mkko<br>PRODUCTION_JUN<br>MATTRIALZ<br>PK<br>mid ia P%<br>rnganintion àd<br>mia regasioaion id<br>id lxility it Fx<br>sanchat code<br>varctue sue runhe<br>vanchat Tme<br>vuctor podost ane<br>venchar<br>du jodoction dae<br>aumne td cost por kg<br>丰 (ten DRAFT a CLOSED<br>MATERIAL FLOW ENTRIE<br>BN COST<br>tuad FK<br>uid i PK<br>prodaetoo_rn_id FK<br>uaid pdatan ru ad F<br>FK<br>vachar<br>cnam fowr ope INPUL PRODUCT, LOSS, BETURNE<br>mmetic surt_st<br>qustity_ls<br>maneic I_alocation_peroesi<br>uzic uzt sust paz kp uupsdart haga<br>varche<br><!-- End of picture text -->



<!-- Start of picture text -->
Lampiran  5 ERD<br><!-- End of picture text -->

30 



<!-- Start of picture text -->
Dashboard<br>12.450 11,.980 90,2% 485<br>10,800 Rp 18.75M<br>Lampiran  6 Page Dashboard<br>CLLa<br>Msterial Managemnent<br>24.. B 21 5<br>watm<br>1642 80<br>1642  Pe l me<br>atae<br><!-- End of picture text -->



<!-- Start of picture text -->
Lampiran  7 Page Material Management<br><!-- End of picture text -->

31 



<!-- Start of picture text -->
Production Management<br>128 11,900 10,800<br>Maicrsel fabzire E edpre Stn<br>tnmetiaig<br>日日<br>IHATTS nyvraont i<br>T<br>901<br>1,08tg<br>h<br>100 14 #1<br><!-- End of picture text -->



<!-- Start of picture text -->
Lampiran  8 Page Production Management<br><!-- End of picture text -->



<!-- Start of picture text -->
MCaLute Fut 0由<br>Material Movements<br>8.500 6.200 15,750<br>Te im wr<br><!-- End of picture text -->

_Lampiran  9 Page Material Movements_ 

32 



<!-- Start of picture text -->
Jejdurial    a       cà<br>Material Balance<br>A. Eapue Materiat Sadunce<br>r<br>a 18.450 田 18.115 335  14/18<br>IsO 14e5) Mans Belanre Equation & Aeenuntabity Iandger<br>4iw ig 18.40kg 22.650 kg<br>  H F<br>ins<br>Lampiran  10 Page Material Balance<br>Settings<br>二i<br>Iqero 040 6<br> P<br>lm aa8 hoom Rs  u t<br>41<br>Ja Wamis 0一<br>一 0<br>日<br>#<br>G :<br>Lampiran  11 Page Settings<br><!-- End of picture text -->

33 



<!-- Start of picture text -->
0.40 18.108  M/18<br><!-- End of picture text -->



<!-- Start of picture text -->
Lampiran  13 Page Material Balance 2<br><!-- End of picture text -->





<!-- Start of picture text -->
Lampiran  12 Page Material Flow & Loss Analysis<br><!-- End of picture text -->

34 



<!-- Start of picture text -->
MFCAAmt<br>"uludul<br>4402,58<br>当<br>Lampiran  14 Page Reports Lampiran  15 Page MFCA Analysis<br><!-- End of picture text -->

35 

