import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';

export default function RoomManager() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const { data } = await supabase.from('rooms').select('*');
    if (data) setRooms(data);
    setLoading(false);
  };

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold border-b pb-2">Manajemen Ruangan</h3>
      {loading ? (
        <p className="text-gray-500">Memuat...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rooms.length > 0 ? rooms.map(room => (
            <div key={room.id} className="p-4 border rounded-md bg-gray-50 hover:shadow-md transition">
              <h4 className="font-semibold text-primary">{room.nama}</h4>
              <p className="text-sm text-gray-600">{room.jenis}</p>
              <span className="inline-block mt-2 text-xs bg-gray-200 px-2 py-1 rounded">{room.publication_status}</span>
            </div>
          )) : (
            <p className="text-gray-500 italic col-span-full">Tidak ada ruangan</p>
          )}
        </div>
      )}
    </section>
  );
}
