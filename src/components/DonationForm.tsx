import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { donationService } from '../services/donations';
import { Button } from './ui/button';
import { Input } from './ui/input';
import DonationSummary from './DonationSummary';

interface DonationFormProps {
  initialRoomId?: string;
  initialNeedId?: string;
  initialRoomName?: string;
  initialNeedName?: string;
  roomsFromDB?: any[];
  onSuccess?: (data: any) => void;
}

export default function DonationForm({ initialRoomId, initialNeedId, initialRoomName, initialNeedName, roomsFromDB, onSuccess }: DonationFormProps) {
  const [rooms, setRooms] = useState<any[]>([]);
  const [needs, setNeeds] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedNeed, setSelectedNeed] = useState('');
  const [amount, setAmount] = useState(25000);
  const [donorName, setDonorName] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [channel, setChannel] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [selectedNeedName, setSelectedNeedName] = useState('');

  useEffect(() => {
    if (roomsFromDB && roomsFromDB.length > 0) {
      setRooms(roomsFromDB);
    }
    fetchChannelsAndNeeds();
  }, [roomsFromDB]);

  const fetchChannelsAndNeeds = async () => {
    if (!roomsFromDB || roomsFromDB.length === 0) {
      const { data: roomsData } = await supabase.from('rooms').select('*').eq('publication_status', 'published');
      if (roomsData) setRooms(roomsData);
    }
    const { data: needsData } = await supabase.from('needs').select('*').eq('publication_status', 'published');
    const { data: channelsData } = await supabase.from('payment_channels').select('*').eq('aktif', true);
    if (needsData) setNeeds(needsData);
    if (channelsData && channelsData.length > 0) {
      setChannels(channelsData);
    } else {
      // Fallback data jika DB masih kosong
      setChannels([
        { id: 'mock-bca', nama: 'Transfer BCA (Simulasi)', jenis: 'Bank Transfer' },
        { id: 'mock-mandiri', nama: 'Transfer Mandiri (Simulasi)', jenis: 'Bank Transfer' },
        { id: 'mock-qris', nama: 'QRIS / E-Wallet (Simulasi)', jenis: 'QRIS' }
      ]);
    }
  };

  useEffect(() => {
    if (initialRoomId && rooms.length > 0) {
      const matchedRoom = rooms.find(r => 
        r.id === initialRoomId || 
        r.svg_area_id === initialRoomId ||
        (initialRoomId === 'r1' && r.svg_area_id === 'ruang-kelas') ||
        (initialRoomId === 'r2' && r.svg_area_id === 'ruang-mentor') ||
        (initialRoomId === 'r3' && r.svg_area_id === 'asrama') ||
        (initialRoomId === 'r4' && r.svg_area_id === 'kamar-mandi') ||
        (initialRoomId === 'r5' && r.svg_area_id === 'pantry-dapur') ||
        (initialRoomId === 'r6' && r.svg_area_id === 'aula')
      );
      if (matchedRoom) {
        setSelectedRoom(matchedRoom.id);
        setShowSummary(true);
      }
    }
    if (initialNeedName) {
      setSelectedNeedName(initialNeedName);
    } else if (initialNeedId && needs.length > 0) {
      setSelectedNeed(initialNeedId);
      const matchedNeed = needs.find(n => n.id === initialNeedId);
      if (matchedNeed) {
        setSelectedNeedName(matchedNeed.nama);
      }
    }
  }, [initialRoomId, initialNeedId, initialNeedName, rooms, needs]);

  const currentNeeds = needs.filter(n => n.room_id === selectedRoom);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError('');

    // Validate donor name if not anonymous
    if (!anonymous && !donorName.trim()) {
      setNameError('Nama wajib diisi untuk donasi non-anonim');
      return;
    }

    if (amount <= 0 || !Number.isInteger(amount)) {
      alert('Nominal harus angka bulat positif');
      return;
    }

    setLoading(true);

    const normalizedName = anonymous ? null : donorName.trim();

    const { error } = await donationService.create({
      roomId: selectedRoom,
      needId: selectedNeed || undefined,
      donorName: normalizedName || undefined,
      amount,
      anonymous,
      channelId: channel
    });

    setLoading(false);
    if (!error) {
      setSubmitted(true);
      if (onSuccess) {
        onSuccess({ 
          amount, 
          channelName: channels.find(c => c.id === channel)?.nama,
          roomName: rooms.find(r => r.id === selectedRoom)?.nama,
          needName: needs.find(n => n.id === selectedNeed)?.nama
        });
      } else {
        setTimeout(() => setSubmitted(false), 5000);
      }
    } else {
      alert(error.message);
    }
  };

  const selectedRoomName = initialRoomName || rooms.find(r => r.id === selectedRoom)?.nama || '';
  const effectiveNeedName = selectedNeedName || needs.find(n => n.id === selectedNeed)?.nama || '';

  return (
    <section className="max-w-xl mx-auto my-12 p-8 border rounded-xl shadow-lg bg-card space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Lakukan Donasi</h2>
        <p className="text-sm text-muted-foreground italic">SIMULASI: Tidak ada dana nyata yang ditarik.</p>
      </div>

      {submitted && (
        <div className="p-4 bg-success/10 border border-success/30 text-success rounded-lg animate-in fade-in duration-500">
          Donasi Anda telah tercatat! Silakan ikuti instruksi pembayaran yang akan muncul.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {showSummary && selectedRoom ? (
          <DonationSummary 
            roomName={selectedRoomName}
            needName={effectiveNeedName}
            onEdit={() => setShowSummary(false)}
          />
        ) : (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium">Pilih Ruangan</label>
              <select 
                value={selectedRoom} 
                onChange={(e) => {
                  setSelectedRoom(e.target.value);
                  setSelectedNeed(''); // Reset need when room changes
                }} 
                required 
                className="w-full p-2.5 border rounded-md focus:ring-2 focus:ring-accent outline-none"
              >
                <option value="">-- Pilih Ruangan --</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>{r.nama}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Pilih Kebutuhan (Opsional)</label>
              <select value={selectedNeed} onChange={(e) => setSelectedNeed(e.target.value)} className="w-full p-2.5 border rounded-md focus:ring-2 focus:ring-accent outline-none">
                <option value="">-- Umum Ruangan --</option>
                {currentNeeds.map(n => (
                  <option key={n.id} value={n.id}>{n.nama}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className="space-y-3">
          <label className="text-sm font-medium">Nominal Donasi</label>
          <div className="grid grid-cols-3 gap-2">
            {[25000, 50000, 100000].map(v => (
              <Button key={v} type="button" variant="outline" onClick={() => setAmount(v)} className={amount === v ? "border-accent text-accent ring-1 ring-accent" : ""}>
                Rp{v.toLocaleString('id-ID')}
              </Button>
            ))}
          </div>
          <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} required placeholder="Nominal lainnya" />
        </div>

        <div className="flex items-center space-x-2 py-2">
          <input 
            type="checkbox" 
            id="anon" 
            checked={anonymous} 
            onChange={(e) => {
              setAnonymous(e.target.checked);
              if (e.target.checked) setDonorName('');
            }} 
            className="accent-accent h-4 w-4" 
          />
          <label htmlFor="anon" className="text-sm font-medium cursor-pointer">Donasi Anonim</label>
        </div>

        {!anonymous && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Nama Donatur <span className="text-destructive">*</span></label>
            <Input 
              type="text" 
              value={donorName} 
              onChange={(e) => {
                setDonorName(e.target.value);
                setNameError('');
              }}
              required={!anonymous}
              placeholder="Masukkan nama lengkap"
              className={nameError ? "border-destructive" : ""}
            />
            {nameError && <p className="text-xs text-destructive">{nameError}</p>}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Kanal Pembayaran</label>
          <select value={channel} onChange={(e) => setChannel(e.target.value)} required className="w-full p-2.5 border rounded-md focus:ring-2 focus:ring-accent outline-none">
            <option value="">-- Pilih Kanal --</option>
            {channels.map(c => (
              <option key={c.id} value={c.id}>{c.nama} ({c.jenis})</option>
            ))}
          </select>
        </div>

        <Button type="submit" className="w-full py-6 text-lg font-bold" disabled={loading}>
          {loading ? 'Mengirim...' : 'Lanjutkan Donasi'}
        </Button>
      </form>
    </section>
  );
}
