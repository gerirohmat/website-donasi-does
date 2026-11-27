import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import DonationForm from './DonationForm';
import PaymentInstructions from './PaymentInstructions';
import type { DonationRequest, PaymentChannel } from '../domain/donations';
import type { Catalog } from '../services/catalog';

interface DonationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: Catalog;
  initialRoomId?: string | null;
  initialNeedId?: string | null;
}

export default function DonationFormModal({ isOpen, onClose, catalog, initialRoomId, initialNeedId }: DonationFormModalProps) {
  const [submitted, setSubmitted] = useState<{ request: DonationRequest; channel: PaymentChannel } | null>(null);

  // Every opening starts a fresh form.
  useEffect(() => { if (isOpen) setSubmitted(null); }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-10">
          <DialogTitle className="text-xl font-bold">{submitted ? 'Selesaikan pembayaran' : 'Donasi untuk ruangan'}</DialogTitle>
          <DialogDescription>
            {submitted ? 'Ikuti instruksi berikut. Pengurus akan mengonfirmasi dana yang masuk.' : 'Isi 4 langkah singkat, lalu bayar lewat QRIS atau transfer rekening yayasan.'}
          </DialogDescription>
        </DialogHeader>
        {isOpen && (submitted ? (
          <PaymentInstructions request={submitted.request} channel={submitted.channel} onDone={onClose} />
        ) : (
          <DonationForm key={`${initialRoomId}-${initialNeedId}`} catalog={catalog} initialRoomId={initialRoomId} initialNeedId={initialNeedId}
            onSubmitted={(request, channel) => setSubmitted({ request, channel })} />
        ))}
      </DialogContent>
    </Dialog>
  );
}
