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
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard Pengurus</h1>
          <p className="mt-1 text-muted-foreground">Manajemen konten dan dana sekolah</p>
        </div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}>Keluar</Button>
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <ChannelConfig />
          <ReceiptManager />
        </div>
        <div className="space-y-6">
          <RoomManager />
          <AllocationManager />
        </div>
      </section>
    </main>
  );
}
