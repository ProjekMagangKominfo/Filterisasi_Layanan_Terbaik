import { useMemo, createElement, useState, useEffect } from "react";
import Papa from "papaparse";
import "../styles/Dashboard.css";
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

const sawCsvUrl = new URL("../assets/perhitungan_SAW.csv", import.meta.url)
  .href;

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
        if (!response.ok) throw new Error("File CSV tidak ditemukan");

        const csvText = await response.text();
        const parsed = Papa.parse<Record<string, string>>(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        if (parsed.errors.length > 0) {
          throw new Error(`CSV tidak valid: ${parsed.errors[0].message}`);
        }

        setDataSAW(
          parsed.data.map((row) => ({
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
          })),
        );
      } catch (err) {
        setErrorSAW(err instanceof Error ? err.message : "Gagal memuat data");
      } finally {
        setLoadingSAW(false);
      }
    };

    fetchSAWData();
  }, []);

  const top5 = useMemo(() => {
    return dataSAW
      .map((row) => ({
        rank: Number(row.Peringkat),
        fullName: row.nama_layanan.trim(),
        score: Number(row.SkorAkhirSAW),
      }))
      .filter(
        (layanan) =>
          Number.isInteger(layanan.rank) &&
          layanan.rank >= 1 &&
          layanan.rank <= 5 &&
          layanan.fullName.length > 0 &&
          Number.isFinite(layanan.score),
      )
      .sort((a, b) => a.rank - b.rank)
      .map((layanan) => ({
        name: `#${layanan.rank} ${
          layanan.fullName.length > 10
            ? layanan.fullName.slice(0, 10) + "…"
            : layanan.fullName
        }`,
        ...layanan,
      }));
  }, [dataSAW]);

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
    payload?: {
      payload: { fullName: string; rank: number; score: number };
    }[];
  }

  function CustomBarTooltip({ active, payload }: CustomBarTooltipProps) {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return createElement(
        "div",
        { className: "custom-tooltip" },
        createElement("p", { className: "tooltip-label" }, data.fullName),
        createElement(
          "p",
          { className: "tooltip-value" },
          `Peringkat ${data.rank} · Skor SAW ${data.score.toFixed(3)}`,
        ),
      );
    }
    return null;
  }

  return (
    <>
      <section className="charts-row">
        {/* Bar Chart - Top 5 */}
        <div className="chart-card">
          <h2 className="chart-title">Top 5 layanan Terbaik</h2>
          <div className="chart-container">
            {loadingSAW ? (
              <div className="chart-status" role="status">
                Memuat data peringkat...
              </div>
            ) : errorSAW ? (
              <div className="chart-status chart-status-error" role="alert">
                Gagal memuat data SAW: {errorSAW}
              </div>
            ) : top5.length === 0 ? (
              <div className="chart-status" role="status">
                Data peringkat 1–5 belum tersedia.
              </div>
            ) : (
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
                    domain={[0, 1]}
                    tickFormatter={(value) => Number(value).toFixed(1)}
                  />
                  <Tooltip
                    content={<CustomBarTooltip />}
                    cursor={{ fill: "rgba(58, 142, 237, 0.08)" }}
                  />
                  <Bar
                    dataKey="score"
                    fill="#4e91f9"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pie Chart - Kategori */}
        <div className="chart-card">
          <h2 className="chart-title">
            Jumlah Kunjungan Berdasarkan Kategori Layanan
          </h2>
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
                  <span className="legend-value">
                    {formatNumber(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section
        className="saw-container"
        aria-label="Kriteria dan skala penilaian SAW"
      >
        <div className="saw-criteria-card">
          <h2 className="chart-title">Kriteria Penilaian SAW</h2>
          <div className="saw-criteria-scroll">
            <table className="criteria-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Kriteria</th>
                  <th>Tipe</th>
                  <th>Bobot</th>
                  <th>Persentase</th>
                  <th>Fokus Penilaian</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>C1</td>
                  <td>Keaktifan Layanan</td>
                  <td>Benefit</td>
                  <td>0.30</td>
                  <td>30%</td>
                  <td>Ketersediaan akses &amp; stabilitas server</td>
                </tr>
                <tr>
                  <td>C2</td>
                  <td>Jumlah Kunjungan</td>
                  <td>Benefit</td>
                  <td>0.25</td>
                  <td>25%</td>
                  <td>Total trafik berdasarkan data historis</td>
                </tr>
                <tr>
                  <td>C3</td>
                  <td>Kelengkapan Informasi</td>
                  <td>Benefit</td>
                  <td>0.20</td>
                  <td>20%</td>
                  <td>Kejelasan deskripsi, panduan, &amp; kontak di web</td>
                </tr>
                <tr>
                  <td>C4</td>
                  <td>Kategori Pengguna</td>
                  <td>Benefit</td>
                  <td>0.15</td>
                  <td>15%</td>
                  <td>Jangkauan audiens (Publik vs Internal ASN)</td>
                </tr>
                <tr>
                  <td>C5</td>
                  <td>Platform</td>
                  <td>Benefit</td>
                  <td>0.10</td>
                  <td>10%</td>
                  <td>Kemudahan akses lintas perangkat (Web vs Mobile)</td>
                </tr>
                <tr className="criteria-total">
                  <td></td>
                  <td colSpan={2}>Total</td>
                  <td>1.00</td>
                  <td>100%</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="saw-scales">
          <article className="scale-card scale-c1">
            <h3>
              <span className="scale-dot" aria-hidden="true" />
              Skala C1
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Kriteria</th>
                    <th>Nilai</th>
                    <th>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>C1</td>
                    <td>Keaktifan Layanan</td>
                    <td>5</td>
                    <td>Website terbuka lancar, server stabil, respon cepat</td>
                  </tr>
                  <tr>
                    <td>C1</td>
                    <td>Keaktifan Layanan</td>
                    <td>3</td>
                    <td>
                      Terkadang error 502, loading lambat, atau maintenance
                    </td>
                  </tr>
                  <tr>
                    <td>C1</td>
                    <td>Keaktifan Layanan</td>
                    <td>1</td>
                    <td>Website mati total / domain tidak bisa diakses</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="scale-card scale-c2">
            <h3>
              <span className="scale-dot" aria-hidden="true" />
              Skala C2
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Kriteria</th>
                    <th>Nilai</th>
                    <th>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>C2</td>
                    <td>Jumlah Kunjungan</td>
                    <td>5</td>
                    <td>50.000 kunjungan</td>
                  </tr>
                  <tr>
                    <td>C2</td>
                    <td>Jumlah Kunjungan</td>
                    <td>4</td>
                    <td>15.001 - 50.000 kunjungan</td>
                  </tr>
                  <tr>
                    <td>C2</td>
                    <td>Jumlah Kunjungan</td>
                    <td>3</td>
                    <td>3.001 - 15.000 kunjungan</td>
                  </tr>
                  <tr>
                    <td>C2</td>
                    <td>Jumlah Kunjungan</td>
                    <td>2</td>
                    <td>500 - 3.000 kunjungan</td>
                  </tr>
                  <tr>
                    <td>C2</td>
                    <td>Jumlah Kunjungan</td>
                    <td>1</td>
                    <td>500 kunjungan</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="scale-card scale-c3">
            <h3>
              <span className="scale-dot" aria-hidden="true" />
              Skala C3
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Kriteria</th>
                    <th>Nilai</th>
                    <th>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>C3</td>
                    <td>Kelengkapan Informasi</td>
                    <td>5</td>
                    <td>
                      Ada URL aktif, deskripsi fungsi, panduan/syarat, & kontak
                      bantuan
                    </td>
                  </tr>
                  <tr>
                    <td>C3</td>
                    <td>Kelengkapan Informasi</td>
                    <td>3</td>
                    <td>
                      Hanya ada URL & deskripsi singkat tanpa panduan penggunaan
                    </td>
                  </tr>
                  <tr>
                    <td>C3</td>
                    <td>Kelengkapan Informasi</td>
                    <td>1</td>
                    <td>
                      Hanya form login polos / nama layanan tanpa keterangan apa
                      pun
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="scale-card scale-c4">
            <h3>
              <span className="scale-dot" aria-hidden="true" />
              Skala C4
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Kriteria</th>
                    <th>Nilai</th>
                    <th>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>C4</td>
                    <td>Kategori Pengguna</td>
                    <td>5</td>
                    <td>
                      Terbuka untuk masyarakat umum tanpa status kepegawaian
                    </td>
                  </tr>
                  <tr>
                    <td>C4</td>
                    <td>Kategori Pengguna</td>
                    <td>3</td>
                    <td>
                      Khusus pihak eksternal tertentu (vendor, pengusaha,
                      pelamar)
                    </td>
                  </tr>
                  <tr>
                    <td>C4</td>
                    <td>Kategori Pengguna</td>
                    <td>1</td>
                    <td>
                      Sistem tertutup khusus pegawai / staf instansi pemerintah
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="scale-card scale-c5">
            <h3>
              <span className="scale-dot" aria-hidden="true" />
              Skala C5
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Kriteria</th>
                    <th>Nilai</th>
                    <th>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>C5</td>
                    <td>Platform</td>
                    <td>5</td>
                    <td>
                      Bisa dibuka langsung lewat browser PC & HP tanpa install
                    </td>
                  </tr>
                  <tr>
                    <td>C5</td>
                    <td>Platform</td>
                    <td>3</td>
                    <td>Wajib unduh aplikasi di PlayStore / AppStore</td>
                  </tr>
                  <tr>
                    <td>C5</td>
                    <td>Platform</td>
                    <td>1</td>
                    <td>Hanya berjalan di komputer khusus kantor dinas</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="scale-card scale-c6">
            <h3>
              Contoh perhitungan SAW untuk 3 layanan acak
            </h3>
            <div className="scale-table-scroll">
              <table className="scale-table-saw">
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
                    <td>
                      <a href="https://disdukcapil.bandaacehkota.go.id/" target="_blank" rel="noopener noreferrer">
                        KTP Elektronik
                      </a>
                    </td>
                    <td>0.2</td>
                    <td>0.2</td>
                    <td>0.6</td>
                    <td>1.00</td>
                    <td>1.00</td>
                    <td>
                      <strong className="score">0.48</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <a href="https://layanan.bandaacehkota.go.id" target="_blank" rel="noopener noreferrer">
                        Layanan Banda Aceh
                      </a>
                    </td>
                    <td>0.3</td>
                    <td>0.15</td>
                    <td>0.2</td>
                    <td>0.15</td>
                    <td>0.1</td>
                    <td>
                      <strong className="score">0.9</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <a href="https://sinergi.bandaacehkota.go.id/" target="_blank" rel="noopener noreferrer">
                        Aplikasi Sinergi
                      </a>
                    </td>
                    <td>0.3</td>
                    <td>0.1</td>
                    <td>0.2</td>
                    <td>0.15</td>
                    <td>0.1</td>
                    <td>
                      <strong className="score">0.85</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
