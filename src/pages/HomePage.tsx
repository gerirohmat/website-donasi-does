import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Box, Check, ExternalLink, GraduationCap, HandHeart, Heart, Info, Layers3, MapPin, MousePointer2, Rotate3D, School, X } from 'lucide-react';
import { ROOMS } from '../domain/rooms';
import { NEEDS } from '../domain/needs';
import { CAMPUS_LOCATIONS } from '../domain/campus-3d';
import { KITABISA_URL } from '../lib/config';
import InteractiveMap from '../components/InteractiveMap';
import SchoolMapBoundary from '../components/SchoolMapBoundary';
import PublicNotices from '../components/PublicNotices';
import SchoolInfo from '../components/SchoolInfo';
import '../styles/campus.css';

const SchoolMap3D = lazy(() => import('../components/SchoolMap3D'));
const currency = (value: number) => `Rp${value.toLocaleString('id-ID')}`;

export default function HomePage() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [mapMode, setMapMode] = useState<'3d' | '2d'>('3d');
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const selectedRoom = ROOMS.find((room) => room.id === selectedRoomId);
  const roomNeeds = NEEDS.filter((need) => need.roomId === selectedRoomId);
  const selectRoom = (id: string) => {
    setSelectedRoomId(id);
    requestAnimationFrame(() => {
      detailHeading.current?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedRoomId) setSelectedRoomId(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedRoomId]);

  return (
    <div className="campus-page">
      <a className="campus-skip" href="#campus-content">Langsung ke peta sekolah</a>
      <section id="campus-content" className="campus-stage" aria-label="Peta interaktif dan kebutuhan sekolah">
        <h1 className="sr-only">DOES University — peta kebutuhan sekolah</h1>
        <div className="campus-stage__map">
          {mapMode === '3d' ? (
            <SchoolMapBoundary onFallback={() => setMapMode('2d')}>
              <Suspense fallback={<div className="campus-map-placeholder" role="status"><div className="campus-loader" />Menyiapkan peta 3D…</div>}>
                <SchoolMap3D selectedRoomId={selectedRoomId} onRoomClick={selectRoom} onClearSelection={() => setSelectedRoomId(null)} onFallback={() => setMapMode('2d')} />
              </Suspense>
            </SchoolMapBoundary>
          ) : (
            <div className="campus-2d"><InteractiveMap selectedRoomId={selectedRoomId} onRoomClick={selectRoom} /></div>
          )}
        </div>

        <header className="campus-float campus-topbar">
          <a href="/" className="campus-brand" aria-label="DOES University — beranda">
            <span className="campus-brand__icon"><GraduationCap size={25} strokeWidth={1.8} /></span>
            <span>DOES<span className="campus-brand__secondary"> University</span></span>
          </a>
          <div className="campus-view-switch" aria-label="Pilih tampilan peta">
            <button type="button" aria-pressed={mapMode === '3d'} onClick={() => setMapMode('3d')}><Box size={14} /> 3D</button>
            <button type="button" aria-pressed={mapMode === '2d'} onClick={() => setMapMode('2d')}><Layers3 size={14} /> 2D</button>
          </div>
          <nav aria-label="Navigasi utama">
            <a href="#cara-donasi">Cara berdonasi</a>
          </nav>
          <a className="campus-donate" href={KITABISA_URL} target="_blank" rel="noopener noreferrer"><Heart size={16} /> <span>Ikut berdampak</span></a>
        </header>

        <div className="campus-float campus-stats" aria-label="Ringkasan sekolah">
          <div><strong>6</strong><span>Jenis ruangan</span></div>
          <div><strong>{CAMPUS_LOCATIONS.length}</strong><span>Lokasi di peta</span></div>
          <div><strong>{NEEDS.length}</strong><span>Kebutuhan</span></div>
        </div>

        <aside className="campus-float campus-detail" data-open={selectedRoom ? 'true' : 'false'} aria-label="Detail kebutuhan ruangan">
          {selectedRoom ? (
            <>
              <div className="campus-detail__eyebrow"><span><MapPin size={13} /> RUANG PILIHANMU</span><button type="button" className="campus-icon-button" aria-label="Tutup detail ruangan" onClick={() => setSelectedRoomId(null)}><X size={17} /></button></div>
              <div className="campus-detail__room-icon"><School size={26} strokeWidth={1.5} /></div>
              <h2 ref={detailHeading} tabIndex={-1}>{selectedRoom.name}</h2>
              <p className="campus-detail__intro">Dukungan kecilmu membuka lebih banyak kesempatan untuk belajar dan bertumbuh.</p>
              <div className="campus-detail__divider" />
              <div className="campus-detail__section-title"><h3>Kebutuhan ruangan</h3><span>{roomNeeds.length}</span></div>
              {roomNeeds.length > 0 ? (
                <>
                  <p className="campus-sample-note"><Info size={13} /> Data contoh · belum terverifikasi</p>
                  <ul className="campus-needs">
                    {roomNeeds.map((need) => (
                      <li key={need.id}><span className="campus-need-check"><Check size={13} /></span><div><strong>{need.name}</strong><span>Estimasi contoh</span></div><b>{currency(need.targetAmount)}</b></li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="campus-empty-needs"><Info size={18} /><p>Rincian kebutuhan ruangan ini belum tersedia.</p></div>
              )}
              <div className="campus-detail__donation">
                <p>Satu dukungan, banyak kesempatan.</p>
                <a className="campus-donate campus-donate--full" href={KITABISA_URL} target="_blank" rel="noopener noreferrer"><Heart size={16} /> Donasi melalui Kitabisa <ExternalLink size={14} /></a>
              </div>
            </>
          ) : (
            <div className="campus-detail__welcome">
              <span className="campus-eyebrow">SETIAP RUANG PUNYA CERITA</span>
              <div className="campus-welcome-art" aria-hidden="true"><div /><School size={53} strokeWidth={1} /><span><Heart size={17} /></span></div>
              <h2>Kenali ruangnya.<br />Jadi bagian ceritanya.</h2>
              <p>Pilih penanda atau klik bangunan untuk melihat kebutuhan.</p>
              <div className="campus-welcome-step"><span>01</span><div><strong>Jelajahi sekolah</strong></div><Rotate3D size={18} /></div>
              <div className="campus-welcome-step"><span>02</span><div><strong>Pilih ruangan</strong></div><MousePointer2 size={18} /></div>
              <div className="campus-welcome-step"><span>03</span><div><strong>Berikan dukungan</strong></div><HandHeart size={18} /></div>
            </div>
          )}
        </aside>

        <nav id="ruangan" className="campus-float campus-room-dock" aria-label="Pilih ruangan tanpa menggunakan peta">
          <span>JELAJAHI RUANGAN</span>
          {ROOMS.map((room) => <button key={room.id} type="button" aria-pressed={selectedRoomId === room.id} onClick={() => selectRoom(room.id)}>{room.name}</button>)}
        </nav>

        <a className="campus-float campus-scroll-cue" href="#cara-donasi">Info donasi <ArrowDown size={14} /></a>
      </section>

      <main className="campus-main">
        <section id="cara-donasi" className="campus-impact" aria-labelledby="donation-title">
          <div className="campus-impact__icon"><HandHeart size={28} strokeWidth={1.4} /></div>
          <div><p className="campus-eyebrow">KESEMPATAN ITU BISA KITA BANGUN</p><h2 id="donation-title">Ruang yang lebih baik.</h2><p>Pilih ruangan, kenali kebutuhannya, lalu lanjutkan donasi di Kitabisa.</p></div>
          <a href={KITABISA_URL} target="_blank" rel="noopener noreferrer">Dukung sekolah kami <ArrowRight size={16} /></a>
        </section>
        <div className="campus-public-info"><PublicNotices /><SchoolInfo /></div>
        <footer className="campus-footer"><span>DOES University</span><span>Tempat belajar. Ruang bertumbuh.</span><span>Dibangun bersama kepedulian <Heart size={11} /></span></footer>
      </main>
    </div>
  );
}
