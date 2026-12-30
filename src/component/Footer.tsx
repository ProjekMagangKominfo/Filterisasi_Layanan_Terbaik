import { MapPin, Mail, Phone } from "lucide-react";
import Logo from "../assets/Logo-Pemko-Banda-Aceh.jpg";
import "../styles/Footer.css";

const kategoriItems = ["Tentang Kami", "Program", "Berita & Event"];
const linkItems = ["Pelayanan Publik", "Kebijakan", "Privacy Policy"];

function BulletDotIcon() {
  return (
    <svg
      className="w-3.5 h-3.5 text-blue-300/90 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="8" r="2.2" fill="currentColor" />
    </svg>
  );
}

const Footer = () => {
  return (
    <footer className="diskominfotik-footer">
      {/* 1. Transisi Gelombang SVG Responsif */}
      <div className="w-full overflow-hidden leading-none bg-transparent">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="w-full h-auto min-h-[40px] max-h-[100px] block pointer-events-none"
          aria-hidden="true"
        >
          {/* Path background atas: pita aksen biru royal */}
          <path
            d="M0,44 C320,108 660,12 1020,20 C1220,24 1350,48 1440,68 L1440,120 L0,120 Z"
            fill="#1D4ED8"
          />
          {/* Path utama bawah: navy gelap menyatu ke latar belakang footer */}
          <path
            d="M0,62 C340,120 680,28 1040,34 C1240,38 1360,64 1440,84 L1440,120 L0,120 Z"
            fill="#0B1A3A"
          />
        </svg>
      </div>

      {/* 2. Konten Utama Footer */}
      <div className="bg-[#0B1A3A] pt-6 pb-6 px-6 md:px-12 lg:px-16 text-white text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 max-w-7xl mx-auto items-start">
          {/* Kolom 1: Identitas */}
          <div className="lg:col-span-5 space-y-4 text-left">
            <div className="flex items-center gap-3.5">
              <img
                src={Logo}
                alt="Logo Pemerintah Kota Banda Aceh"
                className="w-12 h-12 rounded-md object-contain bg-white/95 p-1 shrink-0 shadow-xs"
              />
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white leading-none">
                  Dinas Komunikasi Informatika dan Statistik
                </h2>
                <p className="text-xs font-bold uppercase tracking-wider text-white/95 mt-1">
                  KOTA BANDA ACEH
                </p>
              </div>
            </div>

            <p className="text-[14px] leading-relaxed text-gray-300 max-w-md">
              Situs Diskominfotik Kota Banda Aceh merupakan media informasi
              elektronik satu pintu meliputi penyimpanan dan pengelolaan
              informasi serta mekanisme penyampaian informasi dari penyelenggara
              pelayanan publik kepada masyarakat.
            </p>
          </div>

          {/* Kolom 2: Kategori */}
          <div className="lg:col-span-2 text-left">
            <h3 className="text-base font-semibold text-white mb-4">
              Kategori
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              {kategoriItems.map((item) => (
                <li key={item}>
                  <a className="flex items-center gap-2.5  transition-colors">
                    <BulletDotIcon />
                    <span>{item}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Links */}
          <div className="lg:col-span-2 text-left">
            <h3 className="text-base font-semibold text-white mb-4">Links</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              {linkItems.map((item) => (
                <li key={item}>
                  <a className="flex items-center gap-2.5  transition-colors">
                    <BulletDotIcon />
                    <span>{item}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Hubungi Kami */}
          <div className="lg:col-span-3 text-left">
            <h3 className="text-base font-semibold text-white mb-4">
              Hubungi Kami
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>Hubungi: 0821-6544-5643</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>Jl. Tgk. Abu Lam U No.7, Banda Aceh, 23242</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <a
                  href="mailto:diskominfotik@bandaacehkota.go.id"
                  className="hover:text-white transition-colors break-all"
                >
                  diskominfotik@bandaacehkota.go.id
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* 4. Baris Bawah / Copyright (Sub-Footer) */}
        <div className="border-t border-white/10 mt-10 pt-6 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-xs md:text-sm text-gray-300 text-left">
            Copyright &copy; 2026 Diskominfotik. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
