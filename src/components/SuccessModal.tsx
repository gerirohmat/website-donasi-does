import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog"
import { Button } from "./ui/button"
import { Copy, Check, Info } from "lucide-react"
import { useState } from "react"

interface PaymentInstructionsModalProps {
  isOpen: boolean
  onClose: () => void
  donationData: {
    amount: number
    channelName?: string
    roomName?: string
    needName?: string
  } | null
}

export default function PaymentInstructionsModal({ isOpen, onClose, donationData }: PaymentInstructionsModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    }).catch(() => {
      alert('Gagal menyalin. Silakan salin manual.')
    })
  }

  if (!donationData) return null

  const accountNumber = "1234567890"
  const accountName = "Yayasan DOES University"
  const bankName = donationData.channelName?.includes("BCA") ? "BCA" : 
                   donationData.channelName?.includes("Mandiri") ? "Mandiri" : "Bank"

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Permintaan donasi dibuat</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Silakan selesaikan pembayaran untuk melanjutkan donasi Anda
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="bg-info/10 border border-info/30 rounded-lg p-3 flex gap-2">
            <Info className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              Donasi Anda untuk <span className="font-semibold">{donationData.roomName || 'ruangan'}</span>
              {donationData.needName && ` - ${donationData.needName}`}
            </p>
          </div>

          <div className="bg-accent/5 border-2 border-accent/20 p-4 rounded-lg">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">Nominal Transfer</p>
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-accent">Rp{donationData.amount.toLocaleString('id-ID')}</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => copyToClipboard(donationData.amount.toString(), 'amount')}
                className="gap-2"
              >
                {copiedField === 'amount' ? (
                  <>
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-xs">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span className="text-xs">Salin</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-3 border rounded-lg p-4 bg-elevated/60">
            <h3 className="font-semibold text-sm">Instruksi Transfer Bank</h3>
            
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Bank Tujuan</p>
                <p className="font-semibold">{bankName}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Nomor Rekening</p>
                <div className="flex justify-between items-center bg-card border rounded p-2">
                  <span className="font-mono font-semibold">{accountNumber}</span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => copyToClipboard(accountNumber, 'account')}
                  >
                    {copiedField === 'account' ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Atas Nama</p>
                <p className="font-semibold">{accountName}</p>
              </div>
            </div>

            <div className="bg-warning/10 border border-warning/30 rounded p-3 text-xs text-muted-foreground mt-3">
              <p className="font-semibold mb-1">Penting:</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Transfer dengan nominal yang tepat</li>
                <li>Simpan bukti transfer</li>
                <li>Konfirmasi setelah transfer selesai</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <Button onClick={onClose} size="lg" className="w-full font-bold">
            Saya Sudah Transfer
          </Button>
          <Button onClick={onClose} variant="outline" size="sm" className="w-full">
            Simpan Instruksi untuk Nanti
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
