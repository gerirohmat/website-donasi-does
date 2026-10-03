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

  if (loading) return <div className="text-center py-4">Memuat...</div>;
  if (notices.length === 0) return null;

  return (
    <section className="max-w-4xl mx-auto my-8 px-4">
      <h2 className="text-2xl font-bold mb-6">Pemberitahuan Pengalihan Dana</h2>
      <div className="space-y-4">
        {notices.map(notice => (
          <Card key={notice.id} className="border-l-4 border-l-accent">
            <CardHeader>
              <CardTitle className="text-lg">{notice.judul}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{notice.isi}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
