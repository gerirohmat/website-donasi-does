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
    <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Manajemen Ruangan</h3>
      {loading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rooms.length > 0 ? rooms.map(room => (
            <div key={room.id} className="p-4 border rounded-md bg-elevated/60 transition-colors hover:border-[rgb(var(--input))]">
              <h4 className="font-semibold text-accent">{room.nama}</h4>
              <p className="text-sm text-muted-foreground">{room.jenis}</p>
              <span className="mt-2 inline-block rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{room.publication_status}</span>
            </div>
          )) : (
            <p className="text-muted-foreground italic col-span-full">Tidak ada ruangan</p>
          )}
        </div>
      )}
    </section>
  );
}
