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
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Konfigurasi Kanal Pembayaran Manual</h3>
      <form onSubmit={handleSave} className="space-y-4 rounded-lg border bg-background/40 p-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Jenis</span>
          <select value={jenis} onChange={(e) => setJenis(e.target.value)} className="form-control">
            <option value="bank">Transfer Bank</option>
            <option value="qris">QRIS</option>
            <option value="campaign">Tautan Campaign</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Nama (Cth: BCA / QRIS Sekolah)</span>
          <Input type="text" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="BCA - DOES University" required />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Instruksi / No Rekening / URL</span>
          <textarea value={instruksi} onChange={(e) => setInstruksi(e.target.value)} required className="form-control min-h-24 py-2" placeholder="Transfer ke: 1234567890 a.n. Sekolah" />
        </label>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Menyimpan...' : 'Simpan Kanal'}
        </Button>
      </form>
    </section>
  );
}
