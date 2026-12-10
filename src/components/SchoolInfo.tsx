import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export default function SchoolInfo() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('school_settings').select('*').limit(1).maybeSingle();
      if (data) setSettings(data);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  if (loading) return null;
  if (!settings) return null;

  return (
    <section aria-label="Informasi sekolah" className="rounded-[var(--radius-lg)] border bg-card px-6 py-8">
      <div className="mx-auto max-w-2xl text-center">
        <h3 className="text-lg font-bold mb-2">{settings.nama_sekolah}</h3>
        {settings.instagram_url && (
          <a 
            href={settings.instagram_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium text-accent transition-colors hover:bg-secondary"
          >
            <span>Instagram</span>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><circle cx="12" cy="12" r="4" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
        )}
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {settings.mode_prototype 
            ? 'MODE SIMULASI: Website ini hanya untuk tujuan prototype. Tidak ada donasi nyata yang diproses.' 
            : 'Terima kasih atas kontribusi Anda untuk masa depan sekolah yang lebih baik.'}
        </p>
      </div>
    </section>
  );
}
