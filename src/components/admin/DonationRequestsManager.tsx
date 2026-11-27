import { useCallback, useEffect, useState } from 'react';
import { Check, FileText, Landmark, QrCode, RefreshCw, X } from 'lucide-react';
import type { DonationProof, DonationRequest, DonationStatus } from '../../domain/donations';
import { donationService } from '../../services/donations';
import { subscribeDonations } from '../../services/mock-store';
import { cn, donationReference, formatRupiah } from '../../lib/utils';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';

const TABS: { status: DonationStatus; label: string }[] = [
  { status: 'pending', label: 'Menunggu konfirmasi' },
  { status: 'verified', label: 'Dikonfirmasi' },
  { status: 'rejected', label: 'Ditolak' },
];

const dateTime = (value: string) => new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const hoursSince = (value: string) => (Date.now() - new Date(value).getTime()) / 36e5;

function ProofList({ requestId }: { requestId: string }) {
  const [proofs, setProofs] = useState<DonationProof[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    donationService.listProofs(requestId).then(setProofs).catch((err: Error) => setError(err.message));
  }, [requestId]);
  if (error) return <p className="text-xs text-destructive">{error}</p>;
  if (!proofs) return <p className="text-xs text-muted-foreground">Memuat bukti…</p>;
  if (proofs.length === 0) return <p className="text-xs text-muted-foreground">Donatur tidak mengunggah bukti. Cocokkan dengan mutasi rekening/QRIS.</p>;
  return (
    <ul className="space-y-2">
      {proofs.map((proof) => (
        <li key={proof.name}>
          {proof.url && /^data:image|\.(png|jpe?g|webp)(\?|$)/i.test(proof.url) ? (
            <a href={proof.url} target="_blank" rel="noopener noreferrer"><img src={proof.url} alt={`Bukti ${proof.name}`} className="max-h-64 rounded-md border" /></a>
          ) : proof.url ? (
            <a className="inline-flex items-center gap-1.5 text-sm text-accent underline" href={proof.url} target="_blank" rel="noopener noreferrer"><FileText size={14} /> {proof.name}</a>
          ) : (
            <span className="text-xs text-muted-foreground">{proof.name} (pratinjau tidak tersimpan di mode demo)</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function ReviewDialog({ request, onClose, onDone }: { request: DonationRequest; onClose: () => void; onDone: () => void }) {
  const [mode, setMode] = useState<'verify' | 'reject'>('verify');
  const [amountText, setAmountText] = useState(String(request.amount));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'verify') await donationService.verify(request.id, Number(amountText.replace(/\D/g, '')), note.trim());
      else await donationService.reject(request.id, note);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pr-10">
          <DialogTitle>Donasi {donationReference(request.id)}</DialogTitle>
          <DialogDescription>{request.roomName}{request.needName ? ` · ${request.needName}` : ' · Dana umum'} — {formatRupiah(request.amount)} via {request.channelName}</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-elevated/60 p-3 text-sm">
          <div><dt className="text-xs text-muted-foreground">Donatur</dt><dd>{request.donorName ?? '—'} {request.anonymous && <span className="ml-1 rounded bg-secondary px-1.5 text-xs">Anonim</span>}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Kontak</dt><dd className="break-all">{request.donorContact || '—'}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Dikirim</dt><dd>{dateTime(request.createdAt)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Metode</dt><dd>{request.method === 'qris' ? 'QRIS' : 'Transfer bank'}</dd></div>
        </dl>
        <div className="space-y-2"><p className="text-sm font-semibold">Bukti pembayaran</p><ProofList requestId={request.id} /></div>

        <form onSubmit={submit} className="space-y-3 border-t pt-4">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant={mode === 'verify' ? 'default' : 'outline'} onClick={() => setMode('verify')}><Check size={16} /> Dana masuk</Button>
            <Button type="button" variant={mode === 'reject' ? 'destructive' : 'outline'} onClick={() => setMode('reject')}><X size={16} /> Tolak</Button>
          </div>
          {mode === 'verify' && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Nominal yang benar-benar diterima</span>
              <Input inputMode="numeric" value={amountText} onChange={(event) => setAmountText(event.target.value.replace(/\D/g, ''))} />
              <span className="mt-1 block text-xs text-muted-foreground">Nominal ini yang menambah progress {request.needName ?? request.roomName}.</span>
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{mode === 'verify' ? 'Catatan (opsional)' : 'Alasan penolakan'}</span>
            <textarea className="form-control min-h-20 py-2" value={note} onChange={(event) => setNote(event.target.value)} required={mode === 'reject'}
              placeholder={mode === 'verify' ? 'Contoh: masuk mutasi BSI 22/11 10:15' : 'Contoh: dana tidak ditemukan setelah 3 hari'} />
          </label>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" className="w-full" variant={mode === 'reject' ? 'destructive' : 'default'} disabled={busy}>
            {busy ? 'Menyimpan…' : mode === 'verify' ? `Konfirmasi ${formatRupiah(Number(amountText) || 0)} diterima` : 'Tolak permintaan'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function DonationRequestsManager() {
  const [requests, setRequests] = useState<DonationRequest[] | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<DonationStatus>('pending');
  const [reviewing, setReviewing] = useState<DonationRequest | null>(null);

  const load = useCallback(() => {
    donationService.listRequests()
      .then((list) => { setRequests(list); setError(''); })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => { load(); return subscribeDonations(load); }, [load]);

  const visible = (requests ?? []).filter((request) => request.status === tab);
  const count = (status: DonationStatus) => (requests ?? []).filter((request) => request.status === status).length;

  return (
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Donasi masuk</h3>
          <p className="text-sm text-muted-foreground">Cocokkan dengan mutasi rekening/QRIS, lalu konfirmasi. Target: maksimal 24 jam sejak dikirim.</p>
        </div>
        <Button variant="outline" size="sm" onClick={load}><RefreshCw size={14} /> Muat ulang</Button>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((item) => (
          <button key={item.status} type="button" role="tab" aria-selected={tab === item.status} onClick={() => setTab(item.status)}
            className={cn('min-h-10 rounded-lg border px-3 text-sm', tab === item.status ? 'border-primary bg-primary/15' : 'hover:bg-secondary')}>
            {item.label} <span className={cn('ml-1 rounded-full px-1.5 text-xs', item.status === 'pending' && count('pending') > 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>{count(item.status)}</span>
          </button>
        ))}
      </div>

      {error && <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">{error}</p>}
      {!requests && !error && <p className="text-sm text-muted-foreground">Memuat…</p>}
      {requests && visible.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada donasi di kategori ini.</p>}

      {visible.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr><th className="py-2 pr-3 font-medium">Waktu · Ref</th><th className="pr-3 font-medium">Donatur</th><th className="pr-3 font-medium">Tujuan</th><th className="pr-3 font-medium">Nominal</th><th className="pr-3 font-medium">Metode</th><th /></tr>
            </thead>
            <tbody>
              {visible.map((request) => {
                const late = request.status === 'pending' && hoursSince(request.createdAt) > 24;
                return (
                  <tr key={request.id} className="border-t align-top">
                    <td className="py-3 pr-3"><span className="block">{dateTime(request.createdAt)}</span><span className="font-mono text-xs text-muted-foreground">{donationReference(request.id)}</span>
                      {late && <span className="mt-1 block text-xs font-medium text-warning">Lewat 24 jam</span>}</td>
                    <td className="py-3 pr-3"><span className="block">{request.donorName ?? '—'}{request.anonymous && <span className="ml-1 rounded bg-secondary px-1.5 text-xs">Anonim</span>}</span><span className="break-all text-xs text-muted-foreground">{request.donorContact}</span></td>
                    <td className="py-3 pr-3"><span className="block">{request.roomName}</span><span className="text-xs text-muted-foreground">{request.needName ?? 'Dana umum'}</span></td>
                    <td className="py-3 pr-3 tabular-nums"><span className="block font-semibold">{formatRupiah(request.amount)}</span>
                      {request.status === 'verified' && request.verifiedAmount !== request.amount && <span className="text-xs text-success">Diterima {formatRupiah(request.verifiedAmount ?? 0)}</span>}
                      {request.adminNote && <span className="block text-xs text-muted-foreground">{request.adminNote}</span>}</td>
                    <td className="py-3 pr-3"><span className="inline-flex items-center gap-1.5">{request.method === 'qris' ? <QrCode size={14} /> : <Landmark size={14} />}{request.method === 'qris' ? 'QRIS' : 'Transfer'}</span></td>
                    <td className="py-3 text-right"><Button size="sm" variant={request.status === 'pending' ? 'default' : 'outline'} onClick={() => setReviewing(request)}>{request.status === 'pending' ? 'Periksa' : 'Detail'}</Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {reviewing && (reviewing.status === 'pending' ? (
        <ReviewDialog request={reviewing} onClose={() => setReviewing(null)} onDone={() => { setReviewing(null); load(); }} />
      ) : (
        <Dialog open onOpenChange={(open) => !open && setReviewing(null)}>
          <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
            <DialogHeader className="pr-10"><DialogTitle>Donasi {donationReference(reviewing.id)}</DialogTitle>
              <DialogDescription>{reviewing.status === 'verified' ? `Dikonfirmasi ${formatRupiah(reviewing.verifiedAmount ?? 0)}` : 'Ditolak'}{reviewing.verifiedAt ? ` · ${dateTime(reviewing.verifiedAt)}` : ''}</DialogDescription></DialogHeader>
            {reviewing.adminNote && <p className="text-sm">Catatan: {reviewing.adminNote}</p>}
            <div className="space-y-2"><p className="text-sm font-semibold">Bukti pembayaran</p><ProofList requestId={reviewing.id} /></div>
          </DialogContent>
        </Dialog>
      ))}
    </section>
  );
}
