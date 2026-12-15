import "../styles/Footer.css";
import Logo from "../assets/Logo-Pemko-Banda-Aceh.jpg";

const Footer = () => {
  return (
    <footer className="dashboard-footer">
      <div className="dashboard-footer-main">
        <div className="dashboard-footer-brand">
          <span className="dashboard-footer-eyebrow">
            PEMERINTAH KOTA BANDA ACEH
          </span>
          <div>
            <img src={Logo} alt="Logo" />
          </div>
          <h2>Dashboard Layanan Publik</h2>
          <p>
            Informasi terintegrasi untuk mendukung pemantauan dan evaluasi
            layanan publik Kota Banda Aceh.
          </p>
        </div>

        <div className="dashboard-footer-info">
          <h3>Cakupan Informasi</h3>
          <p>
            Statistik kunjungan, kategori layanan, status operasional, serta
            hasil pemeringkatan layanan menggunakan metode SAW.
          </p>
        </div>

        <div className="dashboard-footer-info">
          <h3>Catatan Data</h3>
          <p>
            Data ditampilkan berdasarkan informasi yang tersedia pada dashboard
            dan dapat berubah mengikuti pembaruan sumber data. Gunakan sebagai
            bahan pemantauan dan evaluasi.
          </p>
        </div>
      </div>

      <div className="dashboard-footer-bottom">
        <span>© {new Date().getFullYear()} Pemerintah Kota Banda Aceh</span>
        <span>Dashboard Informasi Layanan Publik</span>
      </div>
    </footer>
  );
};

export default Footer;
