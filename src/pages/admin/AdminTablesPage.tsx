import React, { useState, useEffect } from 'react';
import { QrCode, Download, Printer, RefreshCw, Eye, X, Check } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { qrService } from '../../services/qrService';
import { mockRepo } from '../../db/supabase';
import type { RestaurantTable, QRCodeRecord } from '../../types';

export const AdminTablesPage: React.FC = () => {
  const [tables, setTables] = useState<RestaurantTable[]>(mockRepo.getTables());
  const [qrRecords, setQrRecords] = useState<QRCodeRecord[]>([]);
  const [previewQR, setPreviewQR] = useState<QRCodeRecord | null>(null);
  const [isPrintSheetOpen, setIsPrintSheetOpen] = useState(false);

  useEffect(() => {
    qrService.getAllTableQRCodes().then((records) => {
      setQrRecords(records);
    });
  }, [tables]);

  const handleRegenerate = (tableId: string) => {
    if (confirm('Regenerating this QR code will invalidate previous printouts for this table. Continue?')) {
      const updated = qrService.regenerateTableQR(tableId);
      if (updated) {
        setTables([...mockRepo.getTables()]);
      }
    }
  };

  const handleDownloadPNG = (record: QRCodeRecord, tableNumber: string) => {
    const link = document.createElement('a');
    link.href = record.qr_data_url;
    link.download = `QR-Table-${tableNumber}-SRK-Royal-Dining.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminLayout title="Table QR Codes & Multi-Table Engine">
      <div className="space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-cream-400 shadow-sm">
          <div>
            <h3 className="font-bold text-sm text-forest-900">
              Unique Table QR Architecture
            </h3>
            <p className="text-xs text-charcoal/60 mt-0.5">
              All tables access the same centralized menu while securely identifying the table automatically.
            </p>
          </div>

          <button
            onClick={() => setIsPrintSheetOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-xs flex items-center gap-1.5 shadow"
          >
            <Printer className="w-4 h-4 text-gold" />
            <span>Print All QR Table Stands</span>
          </button>
        </div>

        {/* Tables & QR Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tables.map((table) => {
            const qrRec = qrRecords.find((r) => r.table_id === table.id);

            return (
              <div
                key={table.id}
                className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex flex-col justify-between space-y-4 hover:border-gold/60 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-gold uppercase tracking-wider block">
                      Dine-In Area
                    </span>
                    <h4 className="font-display font-bold text-xl text-forest-900">
                      Table {table.table_number}
                    </h4>
                    <span className="text-xs text-charcoal/60">
                      Capacity: {table.seating_capacity} Guests
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-forest-50 text-forest-800">
                    <QrCode className="w-5 h-5" />
                  </div>
                </div>

                {/* QR Code Graphic Box */}
                <div className="bg-cream-100 p-4 rounded-xl border border-cream-300 flex flex-col items-center justify-center">
                  {qrRec?.qr_data_url ? (
                    <img
                      src={qrRec.qr_data_url}
                      alt={`Table ${table.table_number} QR`}
                      className="w-36 h-36 object-contain"
                    />
                  ) : (
                    <div className="w-36 h-36 flex items-center justify-center text-xs text-charcoal/40">
                      Generating...
                    </div>
                  )}
                  <span className="font-mono text-[11px] text-charcoal/60 mt-2 font-semibold">
                    {table.qr_token}
                  </span>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-cream-300">
                  {qrRec && (
                    <button
                      onClick={() => handleDownloadPNG(qrRec, table.table_number)}
                      className="flex-1 py-2 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 font-semibold text-xs flex items-center justify-center gap-1 border border-forest-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PNG</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleRegenerate(table.id)}
                    className="p-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-charcoal/70 transition-colors"
                    title="Regenerate QR Token"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`/r/srk-royal-dining/menu?tableToken=${table.qr_token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-forest-800 text-cream-100 hover:bg-forest-700 transition-colors"
                    title="Test Open Table Menu"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable All-Table QR Sheet Modal */}
      {isPrintSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-forest-900">Printable QR Table Stands</h3>
                <span className="text-xs text-charcoal/60">Ready to print for table card holders</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-forest-800 text-cream-100 font-bold text-xs flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4 text-gold" />
                  <span>Print Sheet</span>
                </button>
                <button onClick={() => setIsPrintSheetOpen(false)} className="p-1 rounded-full text-charcoal/60">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Grid of print cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {tables.map((table) => {
                const qrRec = qrRecords.find((r) => r.table_id === table.id);
                return (
                  <div
                    key={table.id}
                    className="p-5 rounded-2xl border-2 border-forest-900 bg-cream-50 text-center flex flex-col items-center justify-between space-y-2 shadow-sm"
                  >
                    <h4 className="font-display font-bold text-base text-forest-900">
                      SRK ROYAL DINING
                    </h4>
                    <span className="text-[11px] font-bold text-gold uppercase tracking-wider">
                      SCAN TO VIEW MENU &amp; ORDER
                    </span>
                    {qrRec?.qr_data_url && (
                      <img src={qrRec.qr_data_url} alt="QR" className="w-32 h-32 object-contain my-2" />
                    )}
                    <div className="p-1.5 px-4 rounded-full bg-forest-800 text-cream-50 font-bold text-xs">
                      TABLE {table.table_number}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
