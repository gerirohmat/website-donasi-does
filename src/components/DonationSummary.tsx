import { Button } from './ui/button';

interface DonationSummaryProps {
  roomName: string;
  needName?: string;
  onEdit: () => void;
}

export default function DonationSummary({ roomName, needName, onEdit }: DonationSummaryProps) {
  return (
    <div className="bg-elevated/60 border rounded-lg p-4 mb-4 flex justify-between items-center">
      <div>
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Tujuan Donasi</span>
        <p className="text-base font-bold text-foreground">{roomName}</p>
        <p className="text-sm text-muted-foreground">
          Kebutuhan: <span className="font-medium text-foreground">{needName || 'Umum Ruangan'}</span>
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onEdit} className="text-accent border-accent hover:bg-accent/10">
        Ubah
      </Button>
    </div>
  );
}
