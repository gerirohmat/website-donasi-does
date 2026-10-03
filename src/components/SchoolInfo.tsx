import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export default function SchoolInfo() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('school_settings').select('*').single();
      if (data) setSettings(data);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  if (loading) return null;
  if (!settings) return null;

  return (
    <footer className="mt-12 py-8 border-t bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h3 className="text-lg font-bold mb-2">{settings.nama_sekolah}</h3>
        {settings.instagram_url && (
          <a 
            href={settings.instagram_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-2"
          >
            <span>Instagram</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
          </a>
        )}
        <p className="text-sm text-gray-600 mt-2">
          {settings.mode_prototype 
            ? 'MODE SIMULASI: Website ini hanya untuk tujuan prototype. Tidak ada donasi nyata yang diproses.' 
            : 'Terima kasih atas kontribusi Anda untuk masa depan sekolah yang lebih baik.'}
        </p>
      </div>
    </footer>
  );
}
