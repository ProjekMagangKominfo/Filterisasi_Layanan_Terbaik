import { useMemo, createElement, useState, useEffect } from "react";
import Papa from "papaparse";
import '../styles/Dashboard.css';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface KunjunganLayanan {
  id_layanan: number;
  nama_layanan: string;
  periode: string;
  jumlah_kunjungan: number;
  kategori_layanan: string;
  url: string;
}

// Interface untuk data SAW
interface DataSAW {
  Peringkat: string;
  id_layanan: string;
  nama_layanan: string;
  opd_pengelola: string;
  TotalKunjungan: string;
  R1: string;
  R2: string;
  R3: string;
  R4: string;
  R5: string;
  SkorAkhirSAW: string;
}

const sawCsvUrl = new URL("../assets/perhitungan_SAW.csv", import.meta.url).href;

const PIE_COLORS = [
  "#7C3AED",
  "#6B7280",
  "#F59E0B",
  "#EAB308",
  "#14B8A6",
  "#A855F7",
  "#1F2937",
];

const Dashboard = ({
  formatNumber,
  kunjungan,
}: {
  formatNumber: (num: number) => string;
  kunjungan: KunjunganLayanan[];
}) => {
  // State untuk tabel SAW
  const [dataSAW, setDataSAW] = useState<DataSAW[]>([]);
  const [loadingSAW, setLoadingSAW] = useState(true);
  const [errorSAW, setErrorSAW] = useState<string | null>(null);

  // Ambil data CSV saat komponen dimuat
  useEffect(() => {
    const fetchSAWData = async () => {
      try {
        setLoadingSAW(true);
        const response = await fetch(sawCsvUrl);
        if (!response.ok) throw new Error('File CSV tidak ditemukan');
        
        const csvText = await response.text();
        const parsed = Papa.parse<Record<string, string>>(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        if (parsed.errors.length > 0) {
          throw new Error(`CSV tidak valid: ${parsed.errors[0].message}`);
        }

        setDataSAW(parsed.data.map((row) => ({
          Peringkat: row.Peringkat ?? "",
          id_layanan: row.id_layanan ?? "",
          nama_layanan: row.nama_layanan ?? "",
          opd_pengelola: row.opd_pengelola ?? "",
          TotalKunjungan: row["Total Kunjungan"] ?? "",
          R1: row["R1 (Keaktifan)"] ?? "",
          R2: row["R2 (Skor Kunjungan)"] ?? "",
          R3: row["R3 (Kelengkapan Info)"] ?? "",
          R4: row["R4 (Kategori Pengguna)"] ?? "",
          R5: row["R5 (Platform)"] ?? "",
          SkorAkhirSAW: row["Skor Akhir SAW"] ?? "",
        })));
      } catch (err) {
        setErrorSAW(err instanceof Error ? err.message : 'Gagal memuat data');
      } finally {
        setLoadingSAW(false);
      }
    };

    fetchSAWData();
  }, []);

  const top5 = useMemo(() => {
    const totalPerLayanan = new Map<number, {
      nama: string;
      url: string;
      jumlahKunjungan: number;
    }>();

    kunjungan.forEach((row) => {
      const current = totalPerLayanan.get(row.id_layanan);
      totalPerLayanan.set(row.id_layanan, {
        nama: row.nama_layanan,
        url: row.url,
        jumlahKunjungan: (current?.jumlahKunjungan || 0) + row.jumlah_kunjungan,
      });
    });

    return [...totalPerLayanan.entries()]
      .filter(([, layanan]) => layanan.jumlahKunjungan > 0)
      .sort(([, a], [, b]) => b.jumlahKunjungan - a.jumlahKunjungan)
      .slice(0, 5)
      .map(([id, layanan]) => ({
        name:
          layanan.nama.length > 10
            ? layanan.nama.slice(0, 10) + "…"
            : layanan.nama,
        fullName: layanan.nama,
        url: layanan.url,
        id,
        akses: layanan.jumlahKunjungan,
      }));
  }, [kunjungan]);

  // Data pie chart per kategori
  const kategoriData = useMemo(() => {
    const map: Record<string, number> = {};
    kunjungan.forEach((row) => {
      map[row.kategori_layanan] =
        (map[row.kategori_layanan] || 0) + row.jumlah_kunjungan;
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value,
        percent: ((value / total) * 100).toFixed(1),
      }))
      .sort((a, b) => b.value - a.value);
  }, [kunjungan]);

  interface CustomBarTooltipProps {
    active?: boolean;
    payload?: { payload: { fullName: string; url: string; akses: number } }[];
  }

  function CustomBarTooltip({ active, payload }: CustomBarTooltipProps) {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return createElement("div", { className: "custom-tooltip" },
        createElement("p", { className: "tooltip-label" }, data.fullName),
        createElement("p", { className: "tooltip-value" }, `${formatNumber(data.akses)} kunjungan`),
        data.url && createElement("a", {
          href: data.url,
          target: "_blank",
          rel: "noreferrer",
        }, "Buka layanan"),
      );
    }
    return null;
  }

  return (
    <>
      <section className="charts-row">
        {/* Bar Chart - Top 5 */}
        <div className="chart-card">
          <h2 className="chart-title">5 Layanan Dengan Kunjungan Terbanyak</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={top5}
                margin={{ top: 2.5, right: 2.5, left: 0, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#808385"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={true}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{ fill: "rgba(58, 142, 237, 0.08)" }}
                />
                <Bar
                  dataKey="akses"
                  fill="#4e91f9"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart - Kategori */}
        <div className="chart-card">
          <h2 className="chart-title">Jumlah Kunjungan Berdasarkan Kategori Layanan</h2>
          <div className="pie-layout">
            <div className="pie-chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={kategoriData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {kategoriData.map((_, index) => (
                      <Cell
                        key={`${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      <span style={{ color: "#4e91f9" }}>
                        {formatNumber(Number(value))}
                      </span>,
                      <span style={{ color: "#000000" }}>{name}</span>,
                    ]}
                    contentStyle={{
                      borderRadius: 3,
                      border: "1px solid #9a9a9a",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
                      fontSize: 13,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="pie-legend">
              {kategoriData.map((item, idx) => (
                <div key={item.name} className="legend-item">
                  <span
                    className="legend-dot"
                    style={{
                      backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                    }}
                  />
                  <span className="legend-name">{item.name}</span>
                  <span className="legend-value">{formatNumber(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
<div className="saw-container">
  <div className="saw-container">
  {/* Card 1: Rumus SAW */}
  <div className="saw-card">
    <h3>📐 Rumus Perhitungan Metode SAW</h3>
    <div className="formula-box">
      <p><strong>✅ Kriteria Keuntungan:</strong></p>
      <code>rᵢⱼ = xᵢⱼ / Max(xᵢⱼ)</code>

      <p><strong>⚠️ Kriteria Biaya:</strong></p>
      <code>rᵢⱼ = Min(xᵢⱼ) / xᵢⱼ</code>

      <p><strong>📊 Skor Akhir:</strong></p>
      <code>Vᵢ = Σ ( wⱼ × rᵢⱼ )</code>
    </div>
  </div>

  {/* Card 2: Penjelasan Rumus */}
  <div className="saw-card">
    <h3>📖 Penjelasan Rumus</h3>
    <div className="explanation-box">
      <div className="explanation-item">
        <p className="formula-label"><strong>rᵢⱼ = xᵢⱼ / Max(xᵢⱼ)</strong></p>
        <p className="formula-desc">Nilai asli dibagi nilai tertinggi. Semakin besar nilainya, semakin bagus. Digunakan untuk: keaktifan, jumlah kunjungan, dll.</p>
      </div>

      <div className="explanation-item">
        <p className="formula-label"><strong>rᵢⱼ = Min(xᵢⱼ) / xᵢⱼ</strong></p>
        <p className="formula-desc">Nilai terendah dibagi nilai asli. Semakin kecil nilainya, semakin bagus. Digunakan untuk: waktu tunggu, biaya, dll.</p>
      </div>

      <div className="explanation-item">
        <p className="formula-label"><strong>Vᵢ = Σ ( wⱼ × rᵢⱼ )</strong></p>
        <p className="formula-desc">Hasil kali bobot dengan nilai ternormalisasi dijumlahkan. Hasil tertinggi = layanan terbaik.</p>
      </div>
    </div>
  </div>
</div>

</div>
  <div className="saw-card">
    <h3>🌐 Website yang Diperiksa</h3>
    <div className="table-wrapper">
      <table className="link-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Layanan</th>
            <th>OPD</th>
            <th>Tautan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>SIDADU</td>
            <td>Dinsos</td>
            <td><a href="https://sosial.bandaacehkota.go.id/sidadu" target="_blank" className="link-btn">Buka ↗</a></td>
          </tr>
          <tr>
            <td>2</td>
            <td>BPS Banda Aceh</td>
            <td>BPS</td>
            <td><a href="https://bandaacehkota.bps.go.id" target="_blank" className="link-btn">Buka ↗</a></td>
          </tr>
          <tr>
            <td>3</td>
            <td>CSIRT Banda Aceh</td>
            <td>Diskominfo</td>
            <td><a href="https://csirt.bandaacehkota.go.id" target="_blank" className="link-btn">Buka ↗</a></td>
          </tr>
        </tbody>
      </table>
    </div>
        <h3>📋 Contoh Perhitungan</h3>
    <div className="table-wrapper">
      <table className="saw-table">
        <thead>
          <tr>
            <th>Layanan</th>
            <th>R1</th>
            <th>R2</th>
            <th>R3</th>
            <th>R4</th>
            <th>R5</th>
            <th>Skor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>SIDADU</strong></td>
            <td>1.00</td>
            <td>0.95</td>
            <td>1.00</td>
            <td>0.80</td>
            <td>1.00</td>
            <td><strong className="score">0.962</strong></td>
          </tr>
          <tr>
            <td><strong>BPS Banda Aceh</strong></td>
            <td>0.80</td>
            <td>1.00</td>
            <td>0.75</td>
            <td>1.00</td>
            <td>0.88</td>
            <td><strong className="score">0.874</strong></td>
          </tr>
          <tr>
            <td><strong>SIM TAKKAH</strong></td>
            <td>0.90</td>
            <td>0.85</td>
            <td>1.00</td>
            <td>0.60</td>
            <td>1.00</td>
            <td><strong className="score">0.890</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

      </section>

      {/* 📊 Tabel Hasil SAW — BARU DITAMBAHKAN */}
      <section className="table-section">
        <div className="table-card">
          <h2 className="chart-title">📋 Hasil Peringkat Penilaian SAW</h2>
          
          {loadingSAW && (
            <div className="table-loading">⏳ Memuat data...</div>
          )}
          
          {errorSAW && (
            <div className="table-error">
              ⚠️ {errorSAW}. Pastikan file <code>src/assets/perhitungan_SAW.csv</code> tersedia.
            </div>
          )}
          
          {!loadingSAW && !errorSAW && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Peringkat</th>
                    <th>ID</th>
                    <th>Nama Layanan</th>
                    <th>OPD Pengelola</th>
                    <th>Total Kunjungan</th>
                    <th>R1</th>
                    <th>R2</th>
                    <th>R3</th>
                    <th>R4</th>
                    <th>R5</th>
                    <th>Skor Akhir SAW</th>
                  </tr>
                </thead>
                <tbody>
                  {dataSAW.length === 0 ? (
                    <tr>
                      <td colSpan={12} style={{ textAlign: 'center', padding: '20px' }}>
                        Belum ada data
                      </td>
                    </tr>
                  ) : (
                    dataSAW.map((row, index) => (
                      <tr key={index}>
                        <td className="text-center">{index + 1}</td>
                        <td className="peringkat-cell">{row.Peringkat}</td>
                        <td>{row.id_layanan}</td>
                        <td className="nama-col">{row.nama_layanan}</td>
                        <td>{row.opd_pengelola}</td>
                        <td>{row.TotalKunjungan}</td>
                        <td className="text-center">{row.R1}</td>
                        <td className="text-center">{row.R2}</td>
                        <td className="text-center">{row.R3}</td>
                        <td className="text-center">{row.R4}</td>
                        <td className="text-center">{row.R5}</td>
                        <td className="skor-cell">{row.SkorAkhirSAW}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <style>{`
        .table-section {
          margin-top: 32px;
          width: 100%;
          display: none;
        }
        .table-card {
          background: #ffffff;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          border: 1px solid #e5e7eb;
        }
        .table-wrapper {
          overflow-x: auto;
          margin-top: 16px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          min-width: 1200px;
        }
        .data-table th {
          background: #f8fafc;
          padding: 12px 8px;
          text-align: left;
          font-weight: 600;
          color: #1f2937;
          border-bottom: 2px solid #e5e7eb;
          white-space: nowrap;
        }
        .data-table td {
          padding: 10px 8px;
          border-bottom: 1px solid #f3f4f6;
          color: #374151;
        }
        .data-table tbody tr:hover {
          background: #f9fafb;
        }
        .peringkat-cell {
          font-weight: 600;
          color: #4f46e5;
          text-align: center;
          white-space: nowrap;
        }
        .nama-col {
          max-width: 200px;
        }
        .skor-cell {
          font-weight: 600;
          color: #059669;
          white-space: nowrap;
        }
        .text-center {
          text-align: center;
        }
        .table-loading, .table-error {
          padding: 30px;
          text-align: center;
          font-size: 15px;
        }
        .table-error {
          color: #dc2626;
          background: #fef2f2;
          border-radius: 6px;
        }
        code {
          background: #f3f4f6;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
        }
      `}</style>
    </>
  );
};

export default Dashboard;
