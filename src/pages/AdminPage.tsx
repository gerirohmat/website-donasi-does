import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import AdminLogin from '../components/admin/AdminLogin';
import RoomManager from '../components/admin/RoomManager';
import ReceiptManager from '../components/admin/ReceiptManager';
import AllocationManager from '../components/admin/AllocationManager';
import ChannelConfig from '../components/admin/ChannelConfig';
import { Button } from '../components/ui/button';

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!session) return <AdminLogin onLogin={() => window.location.reload()} />;

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-10">
      <header className="flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Pengurus</h1>
          <p className="text-gray-600">Manajemen konten dan dana sekolah</p>
        </div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}>Keluar</Button>
      </header>

      <section className="grid md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <ChannelConfig />
          <ReceiptManager />
        </div>
        <div className="space-y-8">
          <RoomManager />
          <AllocationManager />
        </div>
      </section>
    </main>
  );
}
