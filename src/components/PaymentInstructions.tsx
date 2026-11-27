import { useState } from 'react';
import { Check, Copy, FileUp, Info, QrCode } from 'lucide-react';
import { CONFIRMATION_NOTE, type DonationRequest, type PaymentChannel } from '../domain/donations';
import { donationService } from '../services/donations';
import { donationReference, formatRupiah } from '../lib/utils';
import { Button } from './ui/button';

interface PaymentInstructionsProps {
  request: DonationRequest;
  channel: PaymentChannel;
  onDone: () => void;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = () => {
    navigator.clipboard.writeText(value)
      .then(() => setState('copied'))
      .catch(() => setState('failed'))
      .finally(() => window.setTimeout(() => setState('idle'), 2000));
  };
  return (
    <Button type="button" variant="outline" size="sm" onClick={copy} aria-label={`Salin ${label}`}>
      {state === 'copied' ? <><Check size={14} className="text-success" /> Tersalin</> : state === 'failed' ? 'Salin manual' : <><Copy size={14} /> Salin</>}
    </Button>
  );
}

export default function PaymentInstructions({ request, channel, onDone }: PaymentInstructionsProps) {
  const [uploads, setUploads] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const reference = donationReference(request.id);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      await donationService.uploadProof(request.id, file);
      setUploads((current) => [...current, file.name]);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Gagal mengunggah bukti.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 rounded-lg border border-info/30 bg-info/10 p-3 text-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-info" />
        <p>Data donasi untuk <b>{request.roomName}</b>{request.needName ? ` · ${request.needName}` : ' · Dana umum'} sudah kami terima. Nomor referensi <b className="font-mono">{reference}</b>.</p>
      </div>

      <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nominal yang dibayar</p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-2xl font-bold tabular-nums">{formatRupiah(request.amount)}</span>
          <CopyButton value={String(request.amount)} label="nominal" />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Bayar dengan nominal yang sama agar mudah dicocokkan.</p>
      </div>

      {channel.method === 'qris' ? (
        <div className="space-y-3 rounded-lg border bg-elevated/60 p-4 text-center">
          <h3 className="text-sm font-semibold">Scan QRIS</h3>
          {channel.qrisImageUrl ? (
            <img src={channel.qrisImageUrl} alt={`Kode QRIS ${channel.name}`} className="mx-auto w-full max-w-64 rounded-lg bg-white p-2" />
          ) : (
            <div className="mx-auto grid aspect-square w-full max-w-48 place-items-center rounded-lg border border-dashed text-muted-foreground">
              <span className="space-y-1 text-xs"><QrCode size={56} className="mx-auto" />{channel.sample ? 'QRIS contoh (mode demo)' : 'Gambar QRIS belum diunggah pengurus'}</span>
            </div>
          )}
          <p className="text-xs text-muted-foreground">{channel.instructions || 'Scan dengan aplikasi bank atau e-wallet apa pun.'}</p>
        </div>
      ) : (
        <dl className="space-y-3 rounded-lg border bg-elevated/60 p-4 text-sm">
          <div><dt className="text-xs text-muted-foreground">Bank</dt><dd className="font-semibold">{channel.bankName || channel.name}</dd></div>
          {channel.accountNumber && (
            <div><dt className="text-xs text-muted-foreground">Nomor rekening</dt>
              <dd className="flex items-center justify-between gap-2"><span className="font-mono text-base font-semibold">{channel.accountNumber}</span><CopyButton value={channel.accountNumber} label="nomor rekening" /></dd></div>
          )}
          {channel.accountHolder && <div><dt className="text-xs text-muted-foreground">Atas nama</dt><dd className="font-semibold">{channel.accountHolder}</dd></div>}
          {channel.instructions && <div><dt className="text-xs text-muted-foreground">Catatan</dt><dd className="whitespace-pre-line">{channel.instructions}</dd></div>}
          {channel.sample && <p className="text-xs text-warning">Rekening contoh (mode demo) — jangan transfer.</p>}
        </dl>
      )}

      <div className="space-y-2 rounded-lg border p-4">
        <p className="text-sm font-semibold">Unggah bukti pembayaran <span className="font-normal text-muted-foreground">(opsional)</span></p>
        <p className="text-xs text-muted-foreground">Membantu pengurus mencocokkan dana lebih cepat. JPG, PNG, WEBP, atau PDF, maks 5 MB.</p>
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-3 text-sm hover:bg-secondary">
          <FileUp size={16} /> {uploading ? 'Mengunggah…' : 'Pilih file bukti'}
          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={uploading}
            onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
        </label>
        {uploads.map((name) => <p key={name} className="flex items-center gap-1.5 text-xs text-success"><Check size={13} /> {name} terunggah</p>)}
        {uploadError && <p className="text-xs text-destructive" role="alert">{uploadError}</p>}
      </div>

      <p className="text-xs text-muted-foreground">*{CONFIRMATION_NOTE}</p>
      <Button type="button" size="lg" className="w-full font-semibold" onClick={onDone}>Selesai</Button>
    </div>
  );
}
