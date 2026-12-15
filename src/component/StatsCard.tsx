import '../styles/StatsCard.css';

const StatsCard = ({formatNumber, stats}: { formatNumber: (num: number) => string; stats: { totalLayanan: number; totalAkses: number; kategori: number; nonAktif: number; } }) => {
    return (
      <section className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Layanan</span>
          <input type="text" className="stat-value" value={stats.totalLayanan} readOnly />
        </div>
        <div className="stat-card">
          <span className="stat-label">Layanan Non-Aktif</span>
          <span className="stat-value">{formatNumber(stats.nonAktif)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total OPD</span>
          <span className="stat-value">21</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Layanan Terbaik</span>
          <span className="stat-value">BPS kota Banda Aceh</span>
        </div>
      </section>
)}

export default StatsCard;