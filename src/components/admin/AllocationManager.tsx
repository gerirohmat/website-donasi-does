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
    <section className="space-y-4 border-t pt-6">
      <h3 className="text-lg font-semibold">Alokasi Dana ke Ruangan</h3>
      <form onSubmit={handleAllocate} className="bg-gray-50 p-4 rounded-lg space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Penerimaan</label>
          <select value={selectedReceipt} onChange={(e) => setSelectedReceipt(e.target.value)} required className="w-full p-2 border rounded">
            <option value="">Pilih Penerimaan</option>
            {receipts.map(r => (
              <option key={r.id} value={r.id}>Ref: {r.external_reference} | Net: Rp{r.net_rupiah}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ruangan</label>
          <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} required className="w-full p-2 border rounded">
            <option value="">Pilih Ruangan</option>
            {rooms.map(r => (
              <option key={r.id} value={r.id}>{r.nama}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Jumlah Alokasi (Rp)</label>
          <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Mengalokasikan...' : 'Alokasikan'}
        </Button>
      </form>

      <div>
        <h4 className="font-semibold mb-3">Daftar Alokasi</h4>
        {allocations.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {allocations.map(a => (
              <div key={a.id} className="p-3 border rounded bg-white text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Ruangan ID: {a.room_id?.substring(0, 8)}</span>
                  <span className="text-accent font-semibold">Rp{a.amount_rupiah}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic text-center py-4">Tidak ada alokasi</p>
        )}
      </div>
    </section>
  );
}
