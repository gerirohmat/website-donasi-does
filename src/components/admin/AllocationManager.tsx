import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function AllocationManager() {
  const [allocations, setAllocations] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: receiptsData } = await supabase.from('receipts').select('*');
    const { data: roomsData } = await supabase.from('rooms').select('*');
    const { data: allocationsData } = await supabase.from('allocations').select('*');
    if (receiptsData) setReceipts(receiptsData);
    if (roomsData) setRooms(roomsData);
    if (allocationsData) setAllocations(allocationsData);
  };

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('Nominal harus positif');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('allocations').insert({
      receipt_id: selectedReceipt,
      room_id: selectedRoom,
      amount_rupiah: amount,
    });
    if (!error) {
      setAmount(0);
      setSelectedReceipt('');
      setSelectedRoom('');
      fetchData();
    } else {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Alokasi Dana ke Ruangan</h3>
      <form onSubmit={handleAllocate} className="space-y-4 rounded-lg border bg-background/40 p-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Penerimaan</span>
          <select value={selectedReceipt} onChange={(e) => setSelectedReceipt(e.target.value)} required className="form-control">
            <option value="">Pilih Penerimaan</option>
            {receipts.map(r => (
              <option key={r.id} value={r.id}>Ref: {r.external_reference} | Net: Rp{r.net_rupiah}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Ruangan</span>
          <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} required className="form-control">
            <option value="">Pilih Ruangan</option>
            {rooms.map(r => (
              <option key={r.id} value={r.id}>{r.nama}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Jumlah Alokasi (Rp)</span>
          <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required />
        </label>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Mengalokasikan...' : 'Alokasikan'}
        </Button>
      </form>

      <div>
        <h4 className="font-semibold mb-3">Daftar Alokasi</h4>
        {allocations.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {allocations.map(a => (
              <div key={a.id} className="rounded-lg border bg-elevated/50 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Ruangan ID: {a.room_id?.substring(0, 8)}</span>
                  <span className="text-accent font-semibold">Rp{a.amount_rupiah}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground italic text-center py-4">Tidak ada alokasi</p>
        )}
      </div>
    </section>
  );
}
