import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function ChannelConfig() {
  const [jenis, setJenis] = useState('bank');
  const [nama, setNama] = useState('');
  const [instruksi, setInstruksi] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('payment_channels').insert({
      jenis,
      nama,
      instruksi,
      aktif: true,
      publication_status: 'published'
    });
    if (!error) {
      setNama('');
      setInstruksi('');
      alert('Kanal pembayaran disimpan');
    } else {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold border-b pb-2">Konfigurasi Kanal Pembayaran Manual</h3>
      <form onSubmit={handleSave} className="bg-gray-50 p-4 rounded-lg space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Jenis</label>
          <select value={jenis} onChange={(e) => setJenis(e.target.value)} className="w-full p-2 border rounded">
            <option value="bank">Transfer Bank</option>
            <option value="qris">QRIS</option>
            <option value="campaign">Tautan Campaign</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Nama (Cth: BCA / QRIS Sekolah)</label>
          <Input type="text" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="BCA - DOES University" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Instruksi / No Rekening / URL</label>
          <textarea value={instruksi} onChange={(e) => setInstruksi(e.target.value)} required className="w-full p-2 border rounded min-h-24" placeholder="Transfer ke: 1234567890 a.n. Sekolah" />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Menyimpan...' : 'Simpan Kanal'}
        </Button>
      </form>
    </section>
  );
}
