import type { Profession } from "@zte/shared";
type Scenario = {
  question: string;
  careful: string;
  careless: string;
  feedback: string;
};
export const INTERVIEWS: Record<"id" | "en", Record<Profession, Scenario>> = {
  id: {
    barista: {
      question: "Pesanan pelanggan berbeda dari catatan. Apa tindakanmu?",
      careful: "Periksa catatan dan konfirmasi ke pelanggan",
      careless: "Abaikan dan selesaikan secepatnya",
      feedback:
        "Konfirmasi pesanan sebelum meracik agar bahan dan uang pelanggan tidak terbuang.",
    },
    warehouse: {
      question:
        "Paket berlabel dingin tiba bersama barang kering. Ke mana kamu menyimpannya?",
      careful: "Periksa label lalu pisahkan ke ruang dingin",
      careless: "Tumpuk semua di rak kering",
      feedback:
        "Pisahkan menurut label: barang dingin memerlukan ruang dingin; barang rapuh perlu pelindung.",
    },
    sales: {
      question:
        "Pelanggan perlu perlindungan hujan dengan anggaran Rp30.000. Apa yang kamu tawarkan?",
      careful: "Tawarkan payung Rp25.000 sesuai kebutuhan",
      careless: "Paksa membeli tas yang lebih mahal",
      feedback:
        "Dengarkan kebutuhan dan hormati anggaran. Penjualan yang sesuai membangun kepercayaan.",
    },
    cashier: {
      question:
        "Belanja Rp18.000 dibayar Rp50.000. Bagaimana kamu menyelesaikannya?",
      careful: "Hitung dan konfirmasi kembalian Rp32.000",
      careless: "Berikan Rp30.000 tanpa menghitung",
      feedback:
        "Cocokkan total dan pembayaran, lalu hitung kembalian sebelum menutup transaksi.",
    },
  },
  en: {
    barista: {
      question: "The customer's order differs from the record. What do you do?",
      careful: "Check the record and confirm with the customer",
      careless: "Ignore it and finish as quickly as possible",
      feedback:
        "Confirm before preparing the drink to avoid wasting ingredients and the customer's money.",
    },
    warehouse: {
      question: "A chilled parcel arrives with dry goods. Where does it go?",
      careful: "Check its label and separate it into cold storage",
      careless: "Stack everything on a dry shelf",
      feedback:
        "Sort by label: chilled goods need cold storage and fragile goods need padding.",
    },
    sales: {
      question:
        "A customer needs rain protection with a Rp30,000 budget. What do you offer?",
      careful: "Offer a Rp25,000 umbrella that meets the need",
      careless: "Push a more expensive bag",
      feedback:
        "Listen to needs and respect the budget. Suitable recommendations build trust.",
    },
    cashier: {
      question: "A Rp18,000 purchase is paid with Rp50,000. What do you do?",
      careful: "Count and confirm Rp32,000 change",
      careless: "Give Rp30,000 without counting",
      feedback:
        "Check the total and payment, then count change before closing the transaction.",
    },
  },
};
