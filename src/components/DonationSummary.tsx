import { Button } from './ui/button';

interface DonationSummaryProps {
  roomName: string;
  needName?: string;
  onEdit: () => void;
}

export default function DonationSummary({ roomName, needName, onEdit }: DonationSummaryProps) {
  return (
    <div className="bg-gray-50 border rounded-lg p-4 mb-4 flex justify-between items-center">
      <div>
        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Tujuan Donasi</span>
        <p className="text-base font-bold text-gray-900">{roomName}</p>
        <p className="text-sm text-gray-600">
          Kebutuhan: <span className="font-medium text-gray-800">{needName || 'Umum Ruangan'}</span>
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onEdit} className="text-accent border-accent hover:bg-accent/10">
        Ubah
      </Button>
    </div>
  );
}
