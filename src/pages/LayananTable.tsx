import { useState, useMemo } from 'react';
import { INITIAL_DATA, type LayananItem } from '../data/layananData';

export type { LayananItem };

export default function LayananTable() {
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua Kategori');
  const [selectedOpd, setSelectedOpd] = useState<string>('Semua OPD');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua Status');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedDetail, setSelectedDetail] = useState<LayananItem | null>(null);

  const itemsPerPage = 8;

  // Daftar opsi filter unik
  const opdList = useMemo(() => {
    const setOpd = new Set<string>();
    INITIAL_DATA.forEach((item) => {
      if (item.opd_pengelola) setOpd.add(item.opd_pengelola);
    });
    return ['Semua OPD', ...Array.from(setOpd).sort()];
  }, []);

  const kategoriList = [
    'Semua Kategori',
    'RAL.01 Layanan Publik',
    'RAL.02 Layanan Administrasi Pemerintahan',
  ];

  const statusList = ['Semua Status', 'Aktif', 'Tidak Aktif',];

  // Filter logic
  const filteredData = useMemo(() => {
    return INITIAL_DATA.filter((item) => {
      // Filter Kategori
      const matchesKategori =
        selectedKategori === 'Semua Kategori' ||
        item.kategori_layanan.toLowerCase().includes(selectedKategori.toLowerCase());

      // Filter OPD
      const matchesOpd =
        selectedOpd === 'Semua OPD' ||
        item.opd_pengelola.toLowerCase() === selectedOpd.toLowerCase();

      // Filter Status
      const matchesStatus =
        selectedStatus === 'Semua Status' ||
        item.status_operasional.toLowerCase() === selectedStatus.toLowerCase();

      // Filter Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.nama_layanan.toLowerCase().includes(q) ||
        item.opd_pengelola.toLowerCase().includes(q) ||
        item.kategori_layanan.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.pengguna.toLowerCase().includes(q) ||
        (item.fungsi && item.fungsi.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q));

      return matchesKategori && matchesOpd && matchesStatus && matchesSearch;
    });
  }, [selectedKategori, selectedOpd, selectedStatus, searchQuery]);

  // Perhitungan pagination dinamis
  const totalCount = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));

  // Penyesuaian currentPage jika melebihi totalPages akibat filter
  const validCurrentPage = Math.min(currentPage, totalPages);

  // Potongan data yang ditampilkan
  const displayedItems = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, validCurrentPage, itemsPerPage]);

  const startIndex = totalCount > 0 ? (validCurrentPage - 1) * itemsPerPage + 1 : 0;
  const endIndex = Math.min((validCurrentPage - 1) * itemsPerPage + displayedItems.length, totalCount);

  // Generate dynamic pagination range with windowing
  const getPaginationItems = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const delta = 2; // 2 halaman di sebelah kiri & kanan halaman aktif
    const left = Math.max(2, validCurrentPage - delta);
    const right = Math.min(totalPages - 1, validCurrentPage + delta);

    const items: (number | string)[] = [1];

    if (left > 2) {
      items.push('...');
    }

    for (let i = left; i <= right; i++) {
      items.push(i);
    }

    if (right < totalPages - 1) {
      items.push('...');
    }

    items.push(totalPages);
    return items;
  };

  // Unduh CSV
  const handleDownloadCSV = () => {
    const headers = [
      'No',
      'ID Layanan',
      'Nama Layanan',
      'OPD Pengelola',
      'Kategori Layanan',
      'Platform',
      'Pengguna',
      'Status Operasional',
      'URL',
      'Fungsi',
    ];
    const rows = filteredData.map((item, idx) => [
      idx + 1,
      item.id_layanan,
      `"${item.nama_layanan.replace(/"/g, '""')}"`,
      `"${item.opd_pengelola.replace(/"/g, '""')}"`,
      `"${item.kategori_layanan.replace(/"/g, '""')}"`,
      `"${item.platform.replace(/"/g, '""')}"`,
      `"${item.pengguna.replace(/"/g, '""')}"`,
      `"${item.status_operasional.replace(/"/g, '""')}"`,
      `"${(item.url || '').replace(/"/g, '""')}"`,
      `"${(item.fungsi || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `data_layanan_egov_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Helper render Platform Badge & Icon
  const renderPlatformBadge = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('web')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
          <svg className="w-3.5 h-3.5 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.6 9h16.8M3.6 15h16.8" />
          </svg>
          Web Based
        </span>
      );
    }
    if (p.includes('mobile')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
          <svg className="w-3.5 h-3.5 text-purple-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          Mobile
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
        <svg className="w-3.5 h-3.5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        Desktop
      </span>
    );
  };

  // Helper render Pengguna Badge & Icon
  const renderPenggunaBadge = (pengguna: string) => {
    if (!pengguna) return <span className="text-gray-400 text-xs italic">-</span>;

    const isAsnOnly = pengguna === 'ASN';
    const isMasyarakatOnly = pengguna === 'Masyarakat';

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${isAsnOnly
            ? 'bg-amber-50 text-amber-800 border border-amber-200'
            : isMasyarakatOnly
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
          }`}
      >
        <svg className="w-3 h-3 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        {pengguna}
      </span>
    );
  };

  // Helper render Status Badge
  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'aktif') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Aktif
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        Tidak Aktif
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6 shadow-sm space-y-4 text-left font-sans">
      {/* Header & Judul */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <span>Katalog Data Layanan E-Government</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
              {totalCount} Total Layanan
            </span>
          </h2>
          <p className="text-xs md:text-sm text-gray-500 mt-0.5">
            Daftar resmi seluruh aplikasi dan layanan SPBE Pemerintah Kota Banda Aceh
          </p>
        </div>


      </div>

      {/* Filter Kategori Tabs (Pill Buttons) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-wrap">
        {kategoriList.map((kat) => {
          const isActive = selectedKategori === kat;
          return (
            <button
              key={kat}
              onClick={() => {
                setSelectedKategori(kat);
                setCurrentPage(1);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer select-none ${isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 hover:text-gray-950'
                }`}
            >
              {kat}
            </button>
          );
        })}
      </div>

      {/* Baris Kontrol: Search Bar & Dropdown Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-1">
        {/* Search Bar (Kolom 6) */}
        <div className="lg:col-span-6 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama layanan, OPD, fungsi, atau URL..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-xs md:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter OPD Dropdown (Kolom 3) */}
        <div className="lg:col-span-3">
          <select
            value={selectedOpd}
            onChange={(e) => {
              setSelectedOpd(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter OPD Pengelola"
            className="w-full py-2 px-3 bg-white border border-gray-200 rounded-lg text-xs md:text-sm text-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs cursor-pointer"
          >
            {opdList.map((opd) => (
              <option key={opd} value={opd}>
                {opd}
              </option>
            ))}
          </select>
        </div>

        {/* Filter Status Operasional (Kolom 3) */}
        <div className="lg:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter Status Operasional"
            className="w-full py-2 px-3 bg-white border border-gray-200 rounded-lg text-xs md:text-sm text-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs cursor-pointer"
          >
            {statusList.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabel Data Standar E-Government (Format Gambar 2) */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-xs">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/80 text-gray-700 text-xs font-semibold uppercase tracking-wider">
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th className="py-3 px-4 min-w-[200px]">Nama Layanan</th>
              <th className="py-3 px-3 min-w-[130px]">OPD Pengelola</th>
              <th className="py-3 px-3 min-w-[180px]">Kategori Layanan</th>
              <th className="py-3 px-3 w-32">Platform</th>
              <th className="py-3 px-3 w-32">Pengguna</th>
              <th className="py-3 px-3 w-28 text-center">Status</th>
              <th className="py-3 px-4 min-w-[200px]">URL &amp; Fungsi</th>
              <th className="py-3 px-4 w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs text-gray-800">
            {displayedItems.length > 0 ? (
              displayedItems.map((item, index) => {
                const itemNumber = (validCurrentPage - 1) * itemsPerPage + index + 1;
                return (
                  <tr key={item.id_layanan} className="hover:bg-blue-50/30 transition-colors">
                    {/* Kolom 1: No */}
                    <td className="py-3.5 px-3 text-center font-medium text-gray-500">
                      {itemNumber}
                    </td>

                    {/* Kolom 2: nama_layanan */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 text-sm leading-tight hover:text-blue-600 transition-colors">
                          {item.nama_layanan}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-gray-400 font-mono">
                            ID: #{item.id_layanan}
                          </span>
                          {item.tahun_pembuatan && (
                            <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.2 rounded">
                              Tahun {item.tahun_pembuatan}
                            </span>
                          )}
                          {item.sub_kategori && (
                            <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded truncate max-w-[140px]">
                              {item.sub_kategori}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Kolom 3: opd_pengelola */}
                    <td className="py-3.5 px-3">
                      <span className="font-semibold text-gray-800 bg-gray-100/80 px-2 py-1 rounded text-xs border border-gray-200/60 inline-block">
                        {item.opd_pengelola}
                      </span>
                    </td>

                    {/* Kolom 4: kategori_layanan */}
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col">
                        <span
                          className={`font-medium ${item.kategori_layanan.startsWith('RAL.01')
                              ? 'text-emerald-700'
                              : 'text-sky-700'
                            }`}
                        >
                          {item.kategori_layanan}
                        </span>
                        {item.jenis_konten && (
                          <span className="text-[11px] text-gray-400 mt-0.5">
                            Konten: {item.jenis_konten}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Kolom 5: platform */}
                    <td className="py-3.5 px-3">{renderPlatformBadge(item.platform)}</td>

                    {/* Kolom 6: pengguna */}
                    <td className="py-3.5 px-3">{renderPenggunaBadge(item.pengguna)}</td>

                    {/* Kolom 7: status_operasional */}
                    <td className="py-3.5 px-3 text-center">
                      {renderStatusBadge(item.status_operasional)}
                    </td>

                    {/* Kolom 8: url & fungsi */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col space-y-1">
                        {item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline font-medium truncate max-w-[220px]"
                            title={item.url}
                          >
                            <svg className="w-3.5 h-3.5 shrink-0 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            <span className="truncate">{item.url.replace(/^https?:\/\//, '')}</span>
                          </a>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">- Tautan tidak tersedia -</span>
                        )}
                        {item.fungsi && (
                          <p className="text-[11px] text-gray-500 line-clamp-2" title={item.fungsi}>
                            {item.fungsi}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Kolom 9: Tombol Aksi Detail */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setSelectedDetail(item)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 transition shadow-xs cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className="py-12 text-center text-gray-400 text-sm">
                  Tidak ada layanan publik yang sesuai dengan filter atau kata kunci pencarian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bagian Paginasi Dinamis */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs md:text-sm text-gray-600">
        <div>
          Menampilkan <span className="font-semibold text-gray-900">{startIndex}</span> sampai{' '}
          <span className="font-semibold text-gray-900">{endIndex}</span> dari{' '}
          <span className="font-semibold text-gray-900">{totalCount}</span> layanan publik terverifikasi
        </div>

        <div className="flex items-center gap-1 md:gap-1.5">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={validCurrentPage === 1}
            className="text-xs text-gray-600 hover:text-blue-600 px-2 py-1 disabled:opacity-30 disabled:hover:text-gray-600 cursor-pointer disabled:cursor-not-allowed font-medium select-none"
          >
            &lt; Sebelumnya
          </button>

          {getPaginationItems().map((item, index) => {
            if (item === '...') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="w-7 h-7 flex items-center justify-center text-gray-400 text-xs select-none"
                >
                  ...
                </span>
              );
            }

            const pageNum = Number(item);
            const isActive = validCurrentPage === pageNum;

            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 flex items-center justify-center rounded text-xs transition-all cursor-pointer select-none ${isActive
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'text-gray-700 hover:bg-gray-100 font-medium'
                  }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={validCurrentPage === totalPages}
            className="text-xs text-gray-600 hover:text-blue-600 px-2 py-1 disabled:opacity-30 disabled:hover:text-gray-600 cursor-pointer disabled:cursor-not-allowed font-medium select-none"
          >
            Selanjutnya &gt;
          </button>
        </div>
      </div>

      {/* Modal Popup Detail Layanan */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 max-w-lg w-full p-6 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                  Detail Layanan #{selectedDetail.id_layanan}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                  {selectedDetail.nama_layanan}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">OPD Pengelola</span>
                <span className="font-semibold text-gray-900">{selectedDetail.opd_pengelola}</span>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">Status Operasional</span>
                <div>{renderStatusBadge(selectedDetail.status_operasional)}</div>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">Platform</span>
                <div>{renderPlatformBadge(selectedDetail.platform)}</div>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">Sasaran Pengguna</span>
                <div>{renderPenggunaBadge(selectedDetail.pengguna)}</div>
              </div>
              <div className="col-span-2 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">Kategori SPBE</span>
                <span className="font-medium text-gray-900">{selectedDetail.kategori_layanan}</span>
                {selectedDetail.sub_kategori && (
                  <span className="text-gray-500 text-[11px] block mt-0.5">
                    Sub Kategori: {selectedDetail.sub_kategori}
                  </span>
                )}
              </div>
              <div className="col-span-2 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block mb-0.5">URL Aplikasi</span>
                {selectedDetail.url ? (
                  <a
                    href={selectedDetail.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all font-medium inline-flex items-center gap-1"
                  >
                    {selectedDetail.url}
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                ) : (
                  <span className="text-gray-400 italic">Tidak ada URL web</span>
                )}
              </div>
              {selectedDetail.fungsi && (
                <div className="col-span-2 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                  <span className="text-gray-500 block mb-0.5">Fungsi Layanan</span>
                  <p className="text-gray-800 leading-relaxed">{selectedDetail.fungsi}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedDetail(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg text-xs font-semibold hover:bg-gray-300 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
