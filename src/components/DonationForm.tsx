import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, Check, Landmark, QrCode, UserRound, VenetianMask } from 'lucide-react';
import { ROOMS } from '../domain/rooms';
import { CONFIRMATION_NOTE, MIN_DONATION, type DonationRequest, type PaymentChannel } from '../domain/donations';
import type { Catalog } from '../services/catalog';
import { donationService, validateDonation } from '../services/donations';
import { cn, formatRupiah, percentOf } from '../lib/utils';
import { isMockMode } from '../lib/config';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface DonationFormProps {
  catalog: Catalog;
  initialRoomId?: string | null;
  initialNeedId?: string | null;
  onSubmitted: (request: DonationRequest, channel: PaymentChannel) => void;
}

const STEPS = ['Tujuan', 'Nominal', 'Data diri', 'Pembayaran'] as const;
const PRESETS = [25000, 50000, 100000, 250000];
type Field = 'roomId' | 'donorName' | 'donorContact' | 'amount' | 'channel';
const STEP_FIELDS: Field[][] = [['roomId'], ['amount'], ['donorName', 'donorContact'], ['channel']];

export default function DonationForm({ catalog, initialRoomId, initialNeedId, onSubmitted }: DonationFormProps) {
  const [step, setStep] = useState(initialRoomId ? 1 : 0);
  const [roomId, setRoomId] = useState(initialRoomId ?? '');
  const [needId, setNeedId] = useState<string | null>(initialNeedId ?? null);
  const [amount, setAmount] = useState(50000);
  const [amountText, setAmountText] = useState('50.000');
  const [anonymous, setAnonymous] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [donorContact, setDonorContact] = useState('');
  const [channels, setChannels] = useState<PaymentChannel[] | null>(null);
  const [channelId, setChannelId] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    donationService.listChannels()
      .then((list) => { if (active) setChannels(list); })
      .catch(() => { if (active) setChannels([]); });
    return () => { active = false; };
  }, []);

  const room = ROOMS.find((item) => item.id === roomId);
  const needs = catalog[roomId]?.needs ?? [];
  const need = needs.find((item) => item.id === needId) ?? null;
  const channel = channels?.find((item) => item.id === channelId) ?? null;
  const input = { roomId, needId, donorName, donorContact, anonymous, amount, channel };
  const allErrors = useMemo(() => validateDonation(input), [roomId, needId, donorName, donorContact, anonymous, amount, channel]);

  const setAmountValue = (value: number) => {
    setAmount(value);
    setAmountText(value ? value.toLocaleString('id-ID') : '');
    setErrors((current) => ({ ...current, amount: undefined }));
  };

  const next = () => {
    const stepErrors = Object.fromEntries(STEP_FIELDS[step].filter((field) => allErrors[field]).map((field) => [field, allErrors[field]]));
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0) setStep((value) => Math.min(value + 1, STEPS.length - 1));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (step < STEPS.length - 1) { next(); return; }
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0 || !channel) {
      const firstStep = STEP_FIELDS.findIndex((fields) => fields.some((field) => allErrors[field]));
      if (firstStep >= 0) setStep(firstStep);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const request = await donationService.create({ ...input, channel }, catalog);
      onSubmitted(request, channel);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Gagal mengirim data donasi. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (field: Field) => errors[field] && <p className="mt-1.5 text-xs text-destructive" role="alert">{errors[field]}</p>;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <ol className="grid grid-cols-4 gap-2" aria-label="Langkah donasi">
        {STEPS.map((label, index) => (
          <li key={label} aria-current={index === step ? 'step' : undefined}
            className={cn('rounded-md border px-2 py-1.5 text-center text-xs font-medium',
              index === step ? 'border-primary bg-primary/15 text-foreground' : index < step ? 'border-success/40 text-success' : 'text-muted-foreground')}>
            <span className="block text-[11px] opacity-70">{index + 1}</span>{label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold">Ruangan mana yang ingin kamu bantu?</legend>
          <div className="grid grid-cols-2 gap-2">
            {ROOMS.map((item) => {
              const progress = catalog[item.id];
              return (
                <button key={item.id} type="button" aria-pressed={roomId === item.id}
                  onClick={() => { setRoomId(item.id); setNeedId(null); setErrors({}); }}
                  className={cn('min-h-14 rounded-lg border p-3 text-left text-sm transition-colors',
                    roomId === item.id ? 'border-primary bg-primary/15' : 'hover:bg-secondary')}>
                  <span className="block font-medium">{item.name}</span>
                  <span className="text-xs text-muted-foreground">{progress?.target ? `${percentOf(progress.collected, progress.target)}% terkumpul` : 'Dana umum'}</span>
                </button>
              );
            })}
          </div>
          {fieldError('roomId')}
          {room && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Untuk kebutuhan apa?</span>
              <select className="form-control" value={needId ?? ''} onChange={(event) => setNeedId(event.target.value || null)}>
                <option value="">Dana umum {room.name} (dipakai sesuai prioritas)</option>
                {needs.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} — {percentOf(item.collected, item.target)}% dari {formatRupiah(item.target)}</option>
                ))}
              </select>
            </label>
          )}
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Berapa nominal donasimu?</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESETS.map((value) => (
              <Button key={value} type="button" variant="outline" aria-pressed={amount === value} onClick={() => setAmountValue(value)}
                className={amount === value ? 'border-primary bg-primary/15' : ''}>{formatRupiah(value)}</Button>
            ))}
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Nominal lain</span>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rp</span>
              <Input inputMode="numeric" className="pl-9" value={amountText} aria-invalid={!!errors.amount}
                onChange={(event) => { const digits = event.target.value.replace(/\D/g, '').slice(0, 10); setAmountValue(Number(digits)); }} />
            </div>
          </label>
          <p className="text-xs text-muted-foreground">Minimal {formatRupiah(MIN_DONATION)}.</p>
          {fieldError('amount')}
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold">Data donatur</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tampilkan nama">
            <button type="button" role="radio" aria-checked={!anonymous} onClick={() => setAnonymous(false)}
              className={cn('flex min-h-12 items-center gap-2 rounded-lg border p-3 text-sm', !anonymous ? 'border-primary bg-primary/15' : 'hover:bg-secondary')}>
              <UserRound size={16} /> Tampilkan nama
            </button>
            <button type="button" role="radio" aria-checked={anonymous} onClick={() => { setAnonymous(true); setErrors((current) => ({ ...current, donorName: undefined })); }}
              className={cn('flex min-h-12 items-center gap-2 rounded-lg border p-3 text-sm', anonymous ? 'border-primary bg-primary/15' : 'hover:bg-secondary')}>
              <VenetianMask size={16} /> Anonim
            </button>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Nama {anonymous && <span className="font-normal text-muted-foreground">(opsional, hanya dilihat pengurus)</span>}</span>
            <Input value={donorName} autoComplete="name" aria-invalid={!!errors.donorName} onChange={(event) => setDonorName(event.target.value)} placeholder="Nama lengkap" />
            {fieldError('donorName')}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">WhatsApp atau email</span>
            <Input value={donorContact} autoComplete="tel" aria-invalid={!!errors.donorContact} onChange={(event) => setDonorContact(event.target.value)} placeholder="08xxxxxxxxxx atau nama@email.com" />
            {fieldError('donorContact')}
          </label>
          <p className="text-xs text-muted-foreground">
            {anonymous ? 'Namamu tidak ditampilkan ke publik. ' : ''}Nama dan kontak hanya dilihat pengurus untuk konfirmasi bila dana belum cocok.
          </p>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold">Bayar lewat mana?</legend>
          {channels === null ? (
            <p className="text-sm text-muted-foreground">Memuat metode pembayaran…</p>
          ) : channels.length === 0 ? (
            <p className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">Belum ada metode pembayaran aktif. Silakan hubungi pengurus sekolah.</p>
          ) : (
            <div className="grid gap-2" role="radiogroup" aria-label="Metode pembayaran">
              {channels.map((item) => (
                <button key={item.id} type="button" role="radio" aria-checked={channelId === item.id}
                  onClick={() => { setChannelId(item.id); setErrors((current) => ({ ...current, channel: undefined })); }}
                  className={cn('flex min-h-14 items-center gap-3 rounded-lg border p-3 text-left text-sm', channelId === item.id ? 'border-primary bg-primary/15' : 'hover:bg-secondary')}>
                  {item.method === 'qris' ? <QrCode size={20} /> : <Landmark size={20} />}
                  <span className="flex-1">
                    <span className="block font-medium">{item.method === 'qris' ? 'QRIS' : 'Transfer rekening yayasan'}</span>
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </span>
                  {channelId === item.id && <Check size={16} className="text-success" />}
                </button>
              ))}
            </div>
          )}
          {fieldError('channel')}

          <div className="space-y-1 rounded-lg border bg-elevated/60 p-3 text-sm">
            <p className="flex items-center gap-2 font-semibold"><Building2 size={15} /> Ringkasan</p>
            <p>{room?.name}{need ? ` · ${need.name}` : ' · Dana umum'}</p>
            <p>{formatRupiah(amount)} · {anonymous ? 'Anonim (nama tidak ditampilkan)' : donorName || '—'}</p>
            <p className="pt-1 text-xs text-muted-foreground">*{CONFIRMATION_NOTE}</p>
          </div>
          {isMockMode && <p className="text-xs text-warning">Mode demo: data hanya tersimpan di browser ini dan tidak ada dana yang ditarik.</p>}
        </fieldset>
      )}

      {submitError && <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm" role="alert">{submitError}</p>}

      <div className="flex gap-2">
        {step > 0 && (
          <Button type="button" variant="outline" onClick={() => { setErrors({}); setStep(step - 1); }}><ArrowLeft size={16} /> Kembali</Button>
        )}
        <Button type="submit" className="flex-1" disabled={submitting || (step === 3 && channels?.length === 0)}>
          {step < STEPS.length - 1 ? <>Lanjut <ArrowRight size={16} /></> : submitting ? 'Mengirim…' : 'Kirim & lihat cara bayar'}
        </Button>
      </div>
    </form>
  );
}
