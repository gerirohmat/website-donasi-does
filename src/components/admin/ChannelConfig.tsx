import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../services/supabase';
import { isMockMode } from '../../lib/config';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface ChannelRow {
  id: string;
  jenis: string;
  nama: string;
  instruksi: string | null;
  bank_name: string | null;
  account_number: string | null;
  account_holder: string | null;
  qris_image_path: string | null;
  aktif: boolean;
}

const ASSET_BUCKET = 'payment-assets';

export default function ChannelConfig() {
  const [channels, setChannels] = useState<ChannelRow[]>([]);
  const [jenis, setJenis] = useState<'qris' | 'bank'>('qris');
  const [nama, setNama] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [instruksi, setInstruksi] = useState('');
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (isMockMode) return;
    const { data, error } = await supabase.from('payment_channels')
      .select('id, jenis, nama, instruksi, bank_name, account_number, account_holder, qris_image_path, aktif').order('created_at');
    if (error) setMessage({ ok: false, text: error.message });
    else setChannels((data ?? []) as ChannelRow[]);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const reset = () => { setNama(''); setBankName(''); setAccountNumber(''); setAccountHolder(''); setInstruksi(''); setQrisFile(null); };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (jenis === 'qris' && !qrisFile) { setMessage({ ok: false, text: 'Unggah gambar QRIS.' }); return; }
    if (jenis === 'bank' && (!bankName.trim() || !/^\d{6,20}$/.test(accountNumber.replace(/\D/g, '')) || !accountHolder.trim())) {
      setMessage({ ok: false, text: 'Isi nama bank, nomor rekening (angka), dan atas nama.' }); return;
    }
    setLoading(true);
    try {
      let qrisPath: string | null = null;
      if (jenis === 'qris' && qrisFile) {
        qrisPath = `qris/${Date.now()}-${qrisFile.name.replace(/[^\w.-]+/g, '_')}`;
        const { error } = await supabase.storage.from(ASSET_BUCKET).upload(qrisPath, qrisFile, { contentType: qrisFile.type });
        if (error) throw error;
      }
      const { error } = await supabase.from('payment_channels').insert({
        jenis, nama: nama.trim(), instruksi: instruksi.trim() || null,
        bank_name: jenis === 'bank' ? bankName.trim() : null,
        account_number: jenis === 'bank' ? accountNumber.replace(/\D/g, '') : null,
        account_holder: jenis === 'bank' ? accountHolder.trim() : null,
        qris_image_path: qrisPath, aktif: true, publication_status: 'published',
      });
      if (error) throw error;
      reset();
      setMessage({ ok: true, text: 'Metode pembayaran disimpan dan aktif.' });
      await load();
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : String((error as { message?: string }).message ?? error) });
    } finally {
      setLoading(false);
    }
  };

  const toggle = async (channel: ChannelRow) => {
    const { error } = await supabase.from('payment_channels').update({ aktif: !channel.aktif }).eq('id', channel.id);
    if (error) setMessage({ ok: false, text: error.message }); else await load();
  };

  if (isMockMode) {
    return (
      <section className="space-y-2 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Metode Pembayaran</h3>
        <p className="text-sm text-muted-foreground">Mode demo memakai QRIS dan rekening contoh. Atur QRIS & rekening yayasan asli setelah situs memakai mode live (VITE_DATA_MODE=live).</p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Metode Pembayaran</h3>
      {channels.length > 0 && (
        <ul className="space-y-2">
          {channels.map((channel) => (
            <li key={channel.id} className="flex items-center justify-between gap-3 rounded-lg border bg-background/40 p-3 text-sm">
              <span><b>{channel.nama}</b> <span className="text-muted-foreground">· {channel.jenis === 'qris' ? 'QRIS' : channel.jenis === 'bank' ? `${channel.bank_name ?? 'Bank'} ${channel.account_number ?? ''}` : channel.jenis}</span></span>
              <Button size="sm" variant={channel.aktif ? 'outline' : 'default'} onClick={() => void toggle(channel)}>{channel.aktif ? 'Nonaktifkan' : 'Aktifkan'}</Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSave} className="space-y-4 rounded-lg border bg-background/40 p-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Jenis</span>
          <select value={jenis} onChange={(event) => setJenis(event.target.value as 'qris' | 'bank')} className="form-control">
            <option value="qris">QRIS</option>
            <option value="bank">Transfer rekening yayasan</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Nama tampilan</span>
          <Input value={nama} onChange={(event) => setNama(event.target.value)} placeholder={jenis === 'qris' ? 'QRIS Yayasan DOES' : 'BSI - Yayasan DOES'} required />
        </label>
        {jenis === 'qris' ? (
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Gambar QRIS (JPG/PNG/WEBP, maks 2 MB)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="form-control py-2" onChange={(event) => setQrisFile(event.target.files?.[0] ?? null)} />
          </label>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block"><span className="mb-1.5 block text-sm font-medium">Bank</span><Input value={bankName} onChange={(event) => setBankName(event.target.value)} placeholder="BSI" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium">No. rekening</span><Input inputMode="numeric" value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium">Atas nama</span><Input value={accountHolder} onChange={(event) => setAccountHolder(event.target.value)} /></label>
          </div>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Catatan untuk donatur (opsional)</span>
          <textarea value={instruksi} onChange={(event) => setInstruksi(event.target.value)} className="form-control min-h-20 py-2" placeholder="Contoh: tambahkan kode unik 3 digit terakhir" />
        </label>
        {message && <p className={message.ok ? 'text-sm text-success' : 'text-sm text-destructive'} role="status">{message.text}</p>}
        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Menyimpan…' : 'Simpan metode pembayaran'}</Button>
      </form>
    </section>
  );
}
