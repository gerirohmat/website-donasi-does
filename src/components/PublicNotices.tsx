import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export default function PublicNotices() {
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    const { data } = await supabase
      .from('public_notices')
      .select('*')
      .eq('publication_status', 'published')
      .order('created_at', { ascending: false });
    if (data) setNotices(data);
    setLoading(false);
  };

  if (loading) return <p role="status" className="py-4 text-center text-sm text-muted-foreground">Memuat pemberitahuan…</p>;
  if (notices.length === 0) return null;

  return (
    <section aria-labelledby="notices-title">
      <h2 id="notices-title" className="mb-4 text-xl font-semibold tracking-tight">Pemberitahuan Pengalihan Dana</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {notices.map(notice => (
          <Card key={notice.id} className="rounded-[var(--radius-lg)] border-l-4 border-l-accent">
            <CardHeader>
              <CardTitle className="text-lg">{notice.judul}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{notice.isi}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
