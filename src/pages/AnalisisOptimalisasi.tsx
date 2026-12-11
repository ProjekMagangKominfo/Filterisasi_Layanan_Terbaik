import '../styles/AnalisisOptimalisasi.css';
import dataAnalisis from '../assets/dataAnalisis.json';

export default function AnalisisOptimalisasi() {
  return (
    <div className="analisis-container">
      
      {/* Main Content (Dua Kolom Layanan) */}
      <div className="analisis-grid">
        
        {/* Kolom Kiri: Sering Digunakan */}
        <div className="analisis-card">
          <h2 className="analisis-title">Layanan dengan Performa Optimal</h2>
          <div className="analisis-list">
            {dataAnalisis.sering_digunakan.map((item) => (
              <ServiceItem key={item.id} data={item} tipe="sering" />
            ))}
          </div>
        </div>

        {/* Kolom Kanan: Jarang Digunakan */}
        <div className="analisis-card">
          <h2 className="analisis-title">Layanan Membutuhkan Optimalisasi</h2>
          <div className="analisis-list">
            {dataAnalisis.jarang_digunakan.map((item) => (
              <ServiceItem key={item.id} data={item} tipe="jarang" />
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
}

// Komponen Card Kecil dengan Kotak Saran Optimalisasi
function ServiceItem({ data, tipe }: { data: any; tipe: 'sering' | 'jarang' }) {
  const saranDefault =
    tipe === 'sering'
      ? 'Jaga stabilitas server dan performa sistem agar layanan tidak down.'
      : 'Aktifkan kembali layanan serta lakukan evaluasi pemanfaatan.';

      // Otomatis hijau untuk 'sering' & merah untuk 'jarang', atau mengikuti properti data.aktif jika diisi
      const isAktif = typeof data.aktif === 'boolean' ? data.aktif : tipe === 'sering';

  return (
    <div className="service-item">
      {/* Bagian Kiri: Titik Status, Nama, Kategori, Jumlah Akses */}
      <div className="service-info">
        <div className="service-header">
          <span className={`status-dot ${isAktif ? 'aktif' : 'non-aktif'}`}
           title={isAktif ? 'Layanan Aktif' : 'Layanan Non-Aktif'}/>

        <h3 className="service-name">{data.nama}</h3>
        </div>
        <p className="service-category">{data.kategori}</p>
        <div className="service-badge">
          {data.akses} Akses
        </div>
      </div>

      {/* Bagian Kanan: Kotak Kecil Saran Optimalisasi */}
      <div className={`service-saran ${tipe}`}>
        <span className="saran-label">Saran Optimalisasi</span>
        <p className="saran-text">{data.saran?.trim() || saranDefault}</p>
      </div>
    </div>
  );
}