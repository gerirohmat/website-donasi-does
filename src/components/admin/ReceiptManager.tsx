import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function ReceiptManager() {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [gross, setGross] = useState<number>(0);
  const [fee, setFee] = useState<number>(0);
  const [ref, setRef] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReceipts();
  }, []);

  const fetchReceipts = async () => {
    const { data } = await supabase.from('receipts').select('*');
    if (data) setReceipts(data);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gross <= 0) {
      alert('Nominal bruto harus positif');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('receipts').insert({
      gross_rupiah: gross,
      fee_rupiah: fee,
      external_reference: ref,
    });
    if (!error) {
      setGross(0);
      setFee(0);
      setRef('');
      fetchReceipts();
    } else {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Penerimaan Dana Manual</h3>
      <form onSubmit={handleCreate} className="space-y-4 rounded-lg border bg-background/40 p-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Referensi Eksternal</span>
          <Input type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Cth: TRF-2026-001" required />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Bruto (Rp)</span>
            <Input type="number" value={gross} onChange={(e) => setGross(Number(e.target.value))} required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Biaya Admin (Rp)</span>
            <Input type="number" value={fee} onChange={(e) => setFee(Number(e.target.value))} />
          </label>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Menyimpan...' : 'Catat Penerimaan'}
        </Button>
      </form>

      <div>
        <h4 className="font-semibold mb-3">Daftar Penerimaan</h4>
        {receipts.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {receipts.map(r => (
              <div key={r.id} className="rounded-lg border bg-elevated/50 p-3 text-sm">
                <div className="flex justify-between items-start">
                  <span className="font-medium">{r.external_reference}</span>
                  <span className="text-accent font-semibold">Rp{r.net_rupiah}</span>
                </div>
                <p className="text-muted-foreground text-xs mt-1">Bruto: Rp{r.gross_rupiah} | Biaya: Rp{r.fee_rupiah}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground italic text-center py-4">Tidak ada penerimaan</p>
        )}
      </div>
    </section>
  );
}
