import { useState, useEffect } from 'react';
import { ROOMS, Room } from '../domain/rooms';
import { NEEDS, Need } from '../domain/needs';
import { supabase } from '../services/supabase';
import DonationFormModal from '../components/DonationFormModal';
import SuccessModal from '../components/SuccessModal';
import PublicNotices from '../components/PublicNotices';
import SchoolInfo from '../components/SchoolInfo';
import { Button } from '../components/ui/button';
import InteractiveMap from '../components/InteractiveMap';

export default function HomePage() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [donationInitial, setDonationInitial] = useState<{ roomId?: string, needId?: string, roomName?: string, needName?: string }>({});
  const [donationData, setDonationData] = useState<any>(null);
  const [roomsFromDB, setRoomsFromDB] = useState<any[]>([]);
  
  const selectedRoom = ROOMS.find((r: Room) => r.id === selectedRoomId);
  const roomNeeds = NEEDS.filter((n: Need) => n.roomId === selectedRoomId);

  useEffect(() => {
    fetchRoomsFromDB();
  }, []);

  const fetchRoomsFromDB = async () => {
    const { data } = await supabase.from('rooms').select('*').eq('publication_status', 'published');
    if (data) setRoomsFromDB(data);
  };

  const handleDonate = (roomId?: string, needId?: string) => {
    const room = ROOMS.find(r => r.id === roomId);
    const need = NEEDS.find(n => n.id === needId);
    setDonationInitial({ 
      roomId, 
      needId,
      roomName: room?.name,
      needName: need?.name
    });
    setIsDonationModalOpen(true);
  };

  const handleDonationSuccess = (data: any) => {
    setDonationData(data);
    setIsDonationModalOpen(false);
    setIsSuccessModalOpen(true);
  };

  const handleSuccessClose = () => {
    setIsSuccessModalOpen(false);
    setDonationData(null);
    setSelectedRoomId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="max-w-4xl mx-auto p-4 space-y-8">
      <h1 className="text-3xl font-bold text-center">Donasi Sekolah</h1>
      
      <div className="bg-gray-50 rounded-lg p-4">
        <InteractiveMap 
          onRoomClick={(id) => setSelectedRoomId(id)}
        />
      </div>
      
      <section className="space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">Daftar Ruangan</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ROOMS.map((room: Room) => (
            <Button
              key={room.id}
              variant={selectedRoomId === room.id ? "default" : "outline"}
              onClick={() => setSelectedRoomId(room.id)}
              className="justify-start h-auto py-3 px-4"
            >
              {room.name}
            </Button>
          ))}
        </div>
      </section>

      {selectedRoom && (
        <div className="fixed inset-x-0 bottom-0 z-50 bg-white border-t border-gray-200 shadow-2xl p-6 md:relative md:inset-auto md:border md:rounded-lg md:shadow-none">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold">{selectedRoom.name}</h2>
                <p className="text-gray-500">{selectedRoom.type}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedRoomId(null)}>Tutup</Button>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Kebutuhan:</h3>
              {roomNeeds.length > 0 ? (
                <div className="grid gap-4">
                  {roomNeeds.map((need: Need) => (
                    <div key={need.id} className="p-4 border rounded-md bg-gray-50 flex justify-between items-center">
                      <div className="flex-1 mr-4">
                        <p className="font-medium">{need.name}</p>
                        <p className="text-sm text-gray-600 mb-2">
                          Terkumpul: <span className="font-semibold text-accent">Rp{need.currentAmount.toLocaleString('id-ID')}</span> / Rp{need.targetAmount.toLocaleString('id-ID')}
                        </p>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-accent h-full" 
                            style={{ width: `${Math.min((need.currentAmount / need.targetAmount) * 100, 100)}%` }} 
                          />
                        </div>
                      </div>
                      <Button size="sm" onClick={() => handleDonate(selectedRoom.id, need.id)}>Donasi</Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic text-center py-4">Tidak ada kebutuhan aktif.</p>
              )}
              
              <div className="pt-4 border-t">
                <Button className="w-full" variant="outline" onClick={() => handleDonate(selectedRoom.id)}>
                  Donasi untuk Ruangan Ini (Umum)
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <PublicNotices />

      <SchoolInfo />

      <DonationFormModal 
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
        initialRoomId={donationInitial.roomId}
        initialNeedId={donationInitial.needId}
        initialRoomName={donationInitial.roomName}
        initialNeedName={donationInitial.needName}
        roomsFromDB={roomsFromDB}
        onSuccess={handleDonationSuccess}
      />

      <SuccessModal 
        isOpen={isSuccessModalOpen}
        onClose={handleSuccessClose}
        donationData={donationData}
      />
    </main>
  );
}
