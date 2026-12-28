import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

type PolicySection = {
  title: string;
  paragraphs: string[];
  items?: string[];
  after?: string;
};

const sections: PolicySection[] = [
  {
    title: "Ruang Lingkup Kebijakan",
    paragraphs: [
      'PT Zelvira Global Indonesia ("Zelvira", "kami") menghormati privasi dan berkomitmen untuk melindungi data pribadi setiap pengguna. Kebijakan Privasi ini menjelaskan cara kami mengumpulkan, menggunakan, menyimpan, mengungkapkan, dan melindungi data pribadi dalam penyelenggaraan Zelvira Seller Center dan layanan terkait.',
      "Kebijakan ini berlaku bagi calon mitra, pemilik toko, pengelola toko, anggota tim, dan pihak lain yang menggunakan layanan kami, baik melalui situs web, aplikasi, maupun kanal komunikasi resmi.",
    ],
  },
  {
    title: "Data yang Kami Kumpulkan",
    paragraphs: [
      "Kami dapat mengumpulkan informasi berikut sesuai dengan fitur yang digunakan dan kebutuhan penyelenggaraan layanan:",
    ],
    items: [
      "Identitas dan kontak: nama, alamat email, nomor telepon, serta informasi penanggung jawab (PIC).",
      "Data akun: identitas pengguna, peran, pengaturan akun, riwayat akses, dan informasi autentikasi yang diperlukan.",
      "Data usaha: nama toko, deskripsi usaha, alamat operasional atau gudang, kategori usaha, dan informasi legalitas usaha.",
      "Dokumen verifikasi: KTP, NPWP, NIB, atau dokumen pendukung lain yang diperlukan untuk verifikasi identitas maupun usaha.",
      "Data keuangan: nama bank, nomor rekening, nama pemilik rekening, saldo penjualan, dan riwayat pencairan dana.",
      "Data transaksi: pesanan, produk, pembayaran, pengiriman, pembatalan, pengembalian, pengembalian dana, dan riwayat aktivitas terkait.",
      "Data konten dan komunikasi: foto produk, video, deskripsi, ulasan, pesan, pengaduan, dan informasi lain yang disampaikan kepada kami.",
      "Data teknis: alamat IP, jenis perangkat, sistem operasi, browser, cookie, log akses, serta informasi penggunaan layanan.",
    ],
    after:
      "Tidak semua kategori data dikumpulkan dari setiap pengguna. Data yang diminta bergantung pada fitur, peran, dan tujuan pemrosesan yang relevan.",
  },
  {
    title: "Cara Kami Memperoleh Data",
    paragraphs: [
      "Data dapat diperoleh secara langsung saat Anda mendaftar, melengkapi profil, mengunggah dokumen, mengelola toko, menggunakan fitur, atau menghubungi kami.",
      "Data tertentu dapat dikumpulkan secara otomatis saat layanan digunakan atau diperoleh dari penyedia pembayaran, logistik, verifikasi, dan mitra lain yang berwenang, sepanjang relevan serta memiliki dasar pemrosesan yang sah.",
    ],
  },
  {
    title: "Tujuan Penggunaan Data",
    paragraphs: ["Kami menggunakan data pribadi untuk tujuan yang relevan, antara lain:"],
    items: [
      "Membuat, mengelola, dan mengamankan akun pengguna serta hak akses anggota tim.",
      "Memverifikasi identitas, legalitas usaha, dan kelayakan pendaftaran mitra.",
      "Menyediakan fitur pengelolaan toko, produk, promosi, persediaan, dan pesanan.",
      "Memproses pembayaran, komisi, saldo penjualan, pencairan dana, dan rekonsiliasi.",
      "Mendukung pengiriman, pelacakan, retur, pengembalian dana, dan penyelesaian sengketa.",
      "Memberikan layanan pelanggan dan menyampaikan informasi penting terkait akun serta transaksi.",
      "Mencegah penipuan, penyalahgunaan akun, pelanggaran kebijakan, dan insiden keamanan.",
      "Mengevaluasi kinerja, memperbaiki layanan, serta menyusun analisis operasional.",
      "Memenuhi kewajiban hukum, perpajakan, audit, atau permintaan sah dari pihak berwenang.",
    ],
  },
  {
    title: "Dasar Pemrosesan Data Pribadi",
    paragraphs: [
      "Pemrosesan data dilakukan berdasarkan dasar yang sah sesuai tujuan dan ketentuan peraturan perundang-undangan yang berlaku. Dasar tersebut dapat mencakup pelaksanaan perjanjian atau permintaan sebelum perjanjian, persetujuan Anda, pemenuhan kewajiban hukum, perlindungan kepentingan vital, pelaksanaan tugas untuk kepentingan umum sesuai kewenangan hukum, dan kepentingan sah lainnya setelah mempertimbangkan hak Anda.",
      "Apabila pemrosesan bergantung pada persetujuan, Anda dapat menarik persetujuan tersebut sesuai ketentuan yang berlaku. Penarikan persetujuan tidak membatalkan keabsahan pemrosesan yang telah dilakukan sebelumnya.",
    ],
  },
  {
    title: "Pengungkapan dan Pembagian Data",
    paragraphs: [
      "Kami dapat mengungkapkan data yang diperlukan kepada pihak yang berwenang untuk tujuan penyelenggaraan layanan, antara lain:",
    ],
    items: [
      "Penyedia infrastruktur, hosting, penyimpanan, keamanan, dan layanan teknis.",
      "Bank, penyedia jasa pembayaran, serta mitra pemrosesan transaksi dan pencairan dana.",
      "Mitra logistik dan pengiriman untuk pengantaran, pelacakan, dan pengembalian pesanan.",
      "Penyedia verifikasi identitas atau usaha, apabila digunakan.",
      "Pembeli atau mitra transaksi sepanjang diperlukan untuk menyelesaikan pesanan.",
      "Auditor, penasihat profesional, dan pihak berwenang berdasarkan kewajiban atau dasar hukum yang sah.",
      "Pihak yang terlibat dalam restrukturisasi, penggabungan, atau pengalihan usaha, apabila diperlukan dan dilaksanakan sesuai ketentuan pelindungan data.",
    ],
    after:
      "Pengungkapan dilakukan sesuai kebutuhan, tujuan, dan dasar hukum yang relevan. Kami tidak memperjualbelikan data pribadi pengguna sebagai komoditas kepada pihak lain.",
  },
  {
    title: "Layanan dan Integrasi Pihak Ketiga",
    paragraphs: [
      "Layanan kami dapat terhubung dengan sistem pembayaran, jasa pengiriman, layanan analitik, autentikasi, media sosial, atau platform eksternal lainnya apabila fitur tersebut tersedia.",
      "Ketika Anda mengaktifkan suatu integrasi, data yang diperlukan dapat diproses sesuai izin yang diberikan dan tujuan penggunaan integrasi tersebut. Anda dapat meninjau atau mencabut izin melalui pengaturan yang tersedia pada layanan terkait.",
      "Pihak ketiga yang bertindak sebagai pengendali data secara mandiri memiliki kebijakan privasi masing-masing. Kami menyarankan Anda untuk membaca kebijakan tersebut sebelum menggunakan layanannya.",
    ],
  },
  {
    title: "Cookie dan Teknologi Serupa",
    paragraphs: [
      "Kami dapat menggunakan cookie dan teknologi serupa untuk menjaga sesi login, mengingat preferensi, mendukung keamanan, mengukur kinerja, dan memahami penggunaan layanan.",
      "Cookie yang tidak diperlukan untuk fungsi inti dikelola sesuai dasar pemrosesan yang berlaku. Anda dapat menyesuaikan pengaturan melalui browser atau pilihan privasi yang tersedia. Menonaktifkan cookie tertentu dapat memengaruhi fungsi layanan.",
    ],
  },
  {
    title: "Komunikasi dan Pemasaran",
    paragraphs: [
      "Kami dapat menghubungi Anda melalui email, nomor telepon, pemberitahuan aplikasi, atau kanal resmi lainnya untuk menyampaikan informasi akun, status verifikasi, pesanan, transaksi, keamanan, dan perubahan layanan.",
      "Komunikasi promosi atau penawaran dikirim berdasarkan dasar pemrosesan yang sah. Anda dapat berhenti menerima komunikasi promosi melalui pilihan berhenti berlangganan yang tersedia atau dengan menghubungi kami. Pesan operasional yang diperlukan untuk penyelenggaraan layanan tetap dapat dikirimkan.",
    ],
  },
  {
    title: "Keamanan Data",
    paragraphs: [
      "Kami berupaya menerapkan langkah teknis dan organisasi yang sesuai dengan risiko pemrosesan data, termasuk pembatasan hak akses, pengamanan sistem, pengelolaan akses internal, serta pemantauan keamanan.",
      "Tidak ada metode penyimpanan atau transmisi elektronik yang sepenuhnya bebas risiko. Anda juga bertanggung jawab menjaga kerahasiaan kredensial akun dan segera melaporkan aktivitas yang mencurigakan melalui kanal resmi kami.",
      "Apabila terjadi kegagalan pelindungan data pribadi, kami akan menindaklanjutinya dan menyampaikan pemberitahuan sesuai kewajiban hukum yang berlaku.",
    ],
  },
  {
    title: "Penyimpanan dan Retensi Data",
    paragraphs: [
      "Kami menyimpan data pribadi selama diperlukan untuk tujuan pengumpulannya, penyelenggaraan layanan, penyelesaian transaksi atau sengketa, pencegahan penyalahgunaan, serta pemenuhan kewajiban pencatatan dan hukum.",
      "Jangka waktu penyimpanan dapat berbeda berdasarkan jenis data, tujuan pemrosesan, dan kewajiban hukum yang berlaku. Setelah data tidak lagi diperlukan dan tidak terdapat kewajiban untuk menyimpannya, data akan dihapus, dimusnahkan, atau dianonimkan sesuai ketentuan yang berlaku.",
    ],
  },
  {
    title: "Pemrosesan dan Transfer Data Lintas Negara",
    paragraphs: [
      "Dalam penyelenggaraan layanan, penyedia infrastruktur atau mitra teknis dapat memproses maupun menyimpan data di lokasi yang berbeda. Apabila terjadi transfer data pribadi ke luar wilayah hukum Indonesia, kami akan melaksanakan transfer tersebut sesuai persyaratan pelindungan data lintas negara dan ketentuan peraturan perundang-undangan yang berlaku.",
    ],
  },
  {
    title: "Hak Anda atas Data Pribadi",
    paragraphs: [
      "Sesuai ketentuan hukum yang berlaku, Anda dapat mengajukan permintaan terkait data pribadi Anda, antara lain:",
    ],
    items: [
      "Memperoleh informasi tentang identitas pengendali, tujuan, dasar, dan pemrosesan data pribadi.",
      "Mengakses dan memperoleh salinan data pribadi Anda.",
      "Melengkapi, memperbarui, atau memperbaiki informasi yang tidak akurat.",
      "Menarik persetujuan untuk pemrosesan yang didasarkan pada persetujuan.",
      "Meminta penghentian, pembatasan, penghapusan, atau pemusnahan data pribadi.",
      "Mengajukan keberatan atas keputusan yang semata-mata didasarkan pada pemrosesan otomatis dan berdampak signifikan sesuai ketentuan hukum.",
      "Memperoleh dan memindahkan data pribadi dalam format yang sesuai apabila persyaratan hukum terpenuhi.",
      "Mengajukan pengaduan dan menempuh upaya hukum sesuai ketentuan yang berlaku.",
    ],
    after:
      "Anda dapat mengajukan permintaan melalui kanal dukungan resmi. Kami dapat melakukan verifikasi identitas untuk melindungi data dari akses yang tidak sah. Permintaan diproses sesuai ketentuan, batas waktu, dan pengecualian yang berlaku.",
  },
  {
    title: "Penutupan Akun dan Penghapusan Data",
    paragraphs: [
      "Anda dapat mengajukan penutupan akun dan penghapusan data pribadi melalui kanal dukungan resmi Zelvira Seller Center. Apabila fitur penghapusan akun mandiri tersedia, Anda juga dapat menggunakan fitur tersebut.",
      "Penutupan akun tidak serta-merta menghapus seluruh data apabila sebagian data masih diperlukan untuk menyelesaikan transaksi, saldo, pengaduan, sengketa, audit, kewajiban perpajakan, pencegahan penyalahgunaan, atau kewajiban hukum lainnya.",
      "Data yang tidak lagi diperlukan akan ditangani sesuai kebijakan retensi dan ketentuan pelindungan data yang berlaku. Kami akan memberikan informasi mengenai tindak lanjut permintaan melalui kanal komunikasi yang relevan.",
    ],
  },
  {
    title: "Tanggung Jawab Mitra Seller",
    paragraphs: [
      "Mitra Seller wajib menjaga keakuratan informasi yang diberikan, menggunakan akun secara bertanggung jawab, dan memastikan bahwa data pribadi pihak lain yang disampaikan kepada Zelvira diperoleh serta digunakan secara sah.",
      "Data pembeli yang diterima untuk memenuhi transaksi hanya boleh digunakan sesuai kebutuhan pemrosesan pesanan, pengiriman, layanan pelanggan, dan kewajiban yang sah. Mitra tidak boleh menggunakan atau mengungkapkannya untuk tujuan lain tanpa dasar pemrosesan yang sesuai.",
    ],
  },
  {
    title: "Privasi Anak",
    paragraphs: [
      "Zelvira Seller Center ditujukan untuk kegiatan pengelolaan usaha dan tidak dirancang secara khusus bagi anak. Apabila pemrosesan data pribadi anak diperlukan, pemrosesan tersebut dilakukan sesuai ketentuan hukum, termasuk persetujuan orang tua atau wali apabila diwajibkan.",
    ],
  },
  {
    title: "Perubahan Kebijakan Privasi",
    paragraphs: [
      "Kami dapat memperbarui kebijakan ini untuk mencerminkan perubahan fitur, proses operasional, maupun ketentuan hukum. Versi terbaru akan diterbitkan melalui kanal resmi dengan mencantumkan tanggal pembaruan.",
      "Apabila perubahan berdampak penting terhadap pemrosesan data pribadi, kami akan memberikan pemberitahuan atau meminta persetujuan baru apabila diwajibkan oleh hukum.",
    ],
  },
  {
    title: "Hukum yang Berlaku",
    paragraphs: [
      "Kebijakan Privasi ini disusun dengan mempertimbangkan ketentuan yang berlaku di Republik Indonesia, termasuk Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi beserta ketentuan terkait yang berlaku.",
    ],
  },
  {
    title: "Hubungi Kami",
    paragraphs: [
      "Jika Anda memiliki pertanyaan, ingin mengajukan pengaduan, meminta informasi, atau menggunakan hak atas data pribadi, silakan menghubungi PT Zelvira Global Indonesia melalui kanal dukungan resmi yang tercantum pada Zelvira Seller Center.",
      "Untuk membantu proses penanganan, sampaikan identitas akun, jenis permintaan, dan informasi pendukung yang relevan. Jangan mengirimkan kata sandi, PIN, atau kode OTP kepada pihak mana pun.",
    ],
  },
];

export default function SellerPrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Beranda Zelvira Seller Center">
            {/* Retains the existing project logo path. */}
            <img
              src="/logo.png"
              alt="Zelvira Seller Center"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <Link
            href="/register-merchant"
            className="inline-flex items-center gap-1.5 text-right text-sm font-medium text-pink-600 hover:underline dark:text-pink-400"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Pendaftaran</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-600/10 text-pink-600 dark:text-pink-400">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kebijakan Privasi</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Zelvira Seller Center · PT Zelvira Global Indonesia
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Terakhir diperbarui: Desember 2026
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {sections.map((section, index) => (
              <section
                key={section.title}
                aria-labelledby={`policy-section-${index + 1}`}
                className="space-y-3 py-6 text-sm leading-7 text-slate-600 dark:text-slate-300"
              >
                <h2
                  id={`policy-section-${index + 1}`}
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  {index + 1}. {section.title}
                </h2>

                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                {section.items && (
                  <ul className="list-disc space-y-1 pl-5 marker:text-slate-400">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}

                {section.after && <p>{section.after}</p>}
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}
