import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

type TermsSection = {
  title: string;
  paragraphs: string[];
  items?: string[];
};

const sections: TermsSection[] = [
  {
    title: "Penerimaan Ketentuan",
    paragraphs: [
      'Selamat datang di Zelvira Seller Center yang dikelola oleh PT Zelvira Global Indonesia ("Zelvira", "kami"). Dengan mendaftar, mengakses, atau menggunakan layanan Seller Center, Anda menyetujui untuk terikat oleh Ketentuan Layanan (Terms of Service) ini beserta Kebijakan Privasi kami.',
      "Apabila Anda tidak menyetujui sebagian atau seluruh ketentuan ini, mohon untuk tidak menggunakan layanan Zelvira Seller Center.",
    ],
  },
  {
    title: "Kelayakan & Pendaftaran Akun Merchant",
    paragraphs: [
      "Untuk menjadi mitra penjual (merchant) di Zelvira, Anda wajib memenuhi persyaratan berikut:",
    ],
    items: [
      "Berusia minimal 18 tahun atau mewakili badan usaha yang sah menurut hukum Republik Indonesia.",
      "Memberikan data identitas, kontak, alamat asal pengiriman, rekening bank, serta dokumen verifikasi (KTP, NPWP, dan/atau NIB) yang benar, akurat, dan terkini.",
      "Satu individu atau akun hanya diperbolehkan memiliki 1 (satu) toko merchant aktif.",
      "Menjaga kerahasiaan kredensial login akun utama dan akun staff toko Anda. Seluruh aktivitas di bawah akun Anda menjadi tanggung jawab Anda.",
    ],
  },
  {
    title: "Persetujuan, Penolakan & Penangguhan (Suspend) Toko",
    paragraphs: [
      "Seluruh pengajuan toko akan melalui proses verifikasi oleh tim Zelvira dengan estimasi waktu 1x24 hingga 3x24 jam kerja. Zelvira berhak menyetujui, menolak, atau menangguhkan sementara (suspend) akun toko apabila ditemukan ketidaksesuaian data, pelanggaran kebijakan, indikasi penipuan, atau aduan pelanggan yang terbukti.",
      "Selama toko berstatus ditangguhkan, seluruh produk dan etalase toko Anda akan disembunyikan sementara dari platform pembeli hingga proses peninjauan selesai.",
    ],
  },
  {
    title: "Pengelolaan Produk & Konten",
    paragraphs: [
      "Merchant bertanggung jawab penuh atas seluruh produk, harga, stok, deskripsi, foto, dan video yang diunggah ke toko masing-masing.",
    ],
    items: [
      "Produk yang dijual wajib legal, asli/tidak melanggar hak kekayaan intelektual pihak ketiga, dan sesuai deskripsi.",
      "Dilarang mencantumkan barang terlarang, palsu, berbahaya, atau konten yang melanggar hukum serta norma kesopanan.",
      "Kategori utama dan kebijakan tingkat marketplace dikelola oleh Super Admin Zelvira.",
    ],
  },
  {
    title: "Pesanan, Pengiriman, Retur & Refund",
    paragraphs: [
      "Merchant wajib memproses dan mengirimkan pesanan yang telah terkonfirmasi lunas tepat waktu serta menginput nomor resi yang valid.",
      "Apabila terjadi barang cacat produksi, salah kirim warna/ukuran, atau kerusakan dalam pengiriman, pembeli berhak mengajukan retur/komplain sesuai kebijakan retur marketplace yang berlaku setelah pesanan selesai.",
    ],
  },
  {
    title: "Keuangan, Komisi & Pencairan Dana",
    paragraphs: [
      "Dana hasil penjualan pesanan akan masuk ke saldo tertahan dan baru tersedia untuk dicairkan setelah pesanan berstatus selesai (COMPLETED) dan memenuhi ketentuan verifikasi marketplace.",
      "Zelvira dapat mengenakan biaya administrasi atau komisi layanan sesuai perjanjian kemitraan yang berlaku. Pencairan dana (withdrawal) ditransfer ke rekening bank terdaftar setelah disetujui oleh tim keuangan Zelvira.",
    ],
  },
  {
    title: "Integrasi Media Sosial & API Pihak Ketiga",
    paragraphs: [
      "Zelvira Seller Center menyediakan fitur opsional untuk menghubungkan akun media sosial milik merchant sendiri (seperti TikTok, Instagram, Facebook, Threads, YouTube, dan LinkedIn) untuk membantu pembuatan dan publikasi konten promosi produk.",
    ],
    items: [
      "Setiap merchant melakukan otorisasi OAuth secara mandiri dan bertanggung jawab penuh atas konten yang diunggah ke akun media sosialnya.",
      "Merchant dapat mencabut izin akses atau memutuskan koneksi akun media sosial kapan saja melalui menu Connect Social Media.",
      "Penggunaan layanan pihak ketiga juga tunduk pada ketentuan layanan masing-masing platform (termasuk TikTok Terms of Service dan Meta Platform Terms).",
    ],
  },
  {
    title: "Batasan Tanggung Jawab",
    paragraphs: [
      "Zelvira berupaya menjaga ketersediaan dan keamanan sistem secara berkelanjutan, namun tidak bertanggung jawab atas gangguan layanan pihak ketiga (seperti ekspedisi, gateway pembayaran, atau platform media sosial) di luar kendali wajar kami.",
    ],
  },
  {
    title: "Perubahan Ketentuan",
    paragraphs: [
      "Zelvira dapat memperbarui Ketentuan Layanan ini dari waktu ke waktu untuk menyesuaikan perkembangan fitur, operasional, atau peraturan perundang-undangan. Perubahan akan berlaku sejak dipublikasikan di halaman ini.",
    ],
  },
  {
    title: "Hubungi Kami",
    paragraphs: [
      "Jika Anda memiliki pertanyaan terkait Ketentuan Layanan ini atau pengajuan peninjauan akun toko, silakan hubungi tim kami melalui email resmi:",
      "PT Zelvira Global Indonesia — Email: support@zelvira.co.id",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-pink-600 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/privacy-policy"
            className="text-sm font-semibold text-pink-600 hover:underline"
          >
            Kebijakan Privasi
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm space-y-8">
          <div className="space-y-3 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-pink-600">
              <FileText className="h-3.5 w-3.5" />
              Dokumen Legal Seller Center
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Ketentuan Layanan (Terms of Service)
            </h1>
            <p className="text-sm text-slate-500">
              Berlaku untuk seluruh mitra merchant di Zelvira Seller Center • Dikelola oleh{" "}
              <strong className="text-slate-700">PT Zelvira Global Indonesia</strong>
            </p>
            <p className="text-xs text-slate-400">Terakhir diperbarui: 30 Desember 2026</p>
          </div>

          <div className="space-y-8">
            {sections.map((sec, idx) => (
              <section key={sec.title} className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">
                  {idx + 1}. {sec.title}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-slate-600">
                    {p}
                  </p>
                ))}
                {sec.items && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-slate-600">
                    {sec.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} PT Zelvira Global Indonesia. All rights reserved.</span>
            <a
              href="mailto:support@zelvira.co.id"
              className="font-semibold text-pink-600 hover:underline"
            >
              support@zelvira.co.id
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
