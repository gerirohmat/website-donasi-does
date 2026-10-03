import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import DonationForm from "./DonationForm"

interface DonationFormModalProps {
  isOpen: boolean
  onClose: () => void
  initialRoomId?: string
  initialNeedId?: string
  roomsFromDB: any[]
  onSuccess: (data: any) => void
  initialRoomName?: string
  initialNeedName?: string
}

export default function DonationFormModal({ isOpen, onClose, initialRoomId, initialNeedId, roomsFromDB, onSuccess, initialRoomName, initialNeedName }: DonationFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold">Lakukan Donasi</DialogTitle>
        </DialogHeader>
        <div className="max-h-[85vh] overflow-y-auto">
          <DonationForm 
            initialRoomId={initialRoomId} 
            initialNeedId={initialNeedId}
            initialRoomName={initialRoomName}
            initialNeedName={initialNeedName}
            roomsFromDB={roomsFromDB}
            onSuccess={onSuccess}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
