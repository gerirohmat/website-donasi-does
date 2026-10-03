interface InteractiveMapProps {
  onRoomClick: (roomId: string) => void;
}

const ROOM_ID_MAP: Record<string, string> = {
  'ruang-kelas': 'r1',
  'ruang-mentor': 'r2',
  'asrama': 'r3',
  'kamar-mandi': 'r4',
  'pantry-dapur': 'r5',
  'aula': 'r6',
};

export default function InteractiveMap({ onRoomClick }: InteractiveMapProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = (e.target as SVGElement).closest('[data-room-id]');
    if (target) {
      const dataRoomId = target.getAttribute('data-room-id');
      const mappedId = dataRoomId ? ROOM_ID_MAP[dataRoomId] : null;
      if (mappedId) onRoomClick(mappedId);
    }
  };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" width="720" height="960" role="img" aria-labelledby="map-title map-desc" onClick={handleClick} className="w-full h-auto">
      <title id="map-title">Denah sementara DOES University</title>
      <desc id="map-desc">Ilustrasi dua dimensi dengan enam area: ruang kelas, ruang mentor, asrama, kamar mandi, pantry atau dapur, dan aula. Susunan ini untuk prototype, bukan lokasi asli dan tidak berskala. Setiap area memiliki ID untuk integrasi website; popup belum tersedia pada file ini.</desc>
      <defs>
        <pattern id="ground-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#e8e8e8" strokeWidth="1"/>
        </pattern>
        <style>{`
          text { font-family: Arial, Helvetica, sans-serif; }
          .room { cursor: pointer; }
          .room .outline { stroke: #202020; stroke-width: 3; transition: stroke .15s; }
          .room:hover .outline { stroke: #d62232; stroke-width: 5; }
          .room:focus-visible .outline { stroke: #d62232; stroke-width: 5; }
          .label { font-size: 23px; font-weight: 700; fill: #202020; }
          .caption { font-size: 14px; fill: #656565; }
          .furniture { fill: #fff; stroke: #b0b0b0; stroke-width: 2; pointer-events: none; }
          .number { font-size: 15px; font-weight: 700; fill: #fff; text-anchor: middle; }
          .detail { pointer-events: none; }
          @media (prefers-reduced-motion: reduce) { .room .outline { transition: none; } }
        `}</style>
      </defs>

      <rect width="720" height="960" fill="#fafafa"/>
      <rect x="36" y="36" width="40" height="6" rx="3" fill="#d62232"/>
      <text x="36" y="78" fontSize="31" fontWeight="700" fill="#171717">DOES University</text>
      <text x="36" y="106" fontSize="16" fill="#626262">Denah sekolah · ilustrasi 2D</text>
      <rect x="36" y="126" width="252" height="30" rx="15" fill="#fce8eb"/>
      <text x="162" y="146" textAnchor="middle" fontSize="12" fontWeight="700" fill="#a21927">PROTOTYPE · BUKAN DENAH ASLI</text>

      <rect x="28" y="182" width="664" height="674" rx="24" fill="#f1f1f1" stroke="#d6d6d6" strokeWidth="2"/>
      <rect x="28" y="182" width="664" height="674" rx="24" fill="url(#ground-grid)"/>
      <path d="M360 816V228 M184 402H536 M184 620H536" fill="none" stroke="#fff" strokeWidth="44" strokeLinecap="round"/>
      <path d="M360 808V228 M184 402H536 M184 620H536" fill="none" stroke="#d0d0d0" strokeWidth="2" strokeDasharray="5 9"/>

      <g id="ruang-kelas" className="room" data-room-id="ruang-kelas" aria-label="01 Ruang kelas">
        <title>01 · Ruang kelas</title>
        <rect className="outline" x="54" y="210" width="278" height="170" rx="12" fill="#fce8eb"/>
        <g className="detail">
          <circle cx="80" cy="237" r="15" fill="#d62232"/><text className="number" x="80" y="242">01</text>
          <rect className="furniture" x="126" y="230" width="142" height="9" rx="3"/>
          <path className="furniture" d="M114 257h38v24h-38z M177 257h38v24h-38z M240 257h38v24h-38z M114 290h38v24h-38z M177 290h38v24h-38z M240 290h38v24h-38z"/>
          <text className="label" x="76" y="350">Ruang kelas</text>
        </g>
      </g>
      <g id="ruang-mentor" className="room" data-room-id="ruang-mentor" aria-label="02 Ruang mentor">
        <title>02 · Ruang mentor</title>
        <rect className="outline" x="388" y="210" width="278" height="170" rx="12" fill="#e8eaed"/>
        <g className="detail">
          <circle cx="414" cy="237" r="15" fill="#353535"/><text className="number" x="414" y="242">02</text>
          <rect className="furniture" x="468" y="248" width="118" height="50" rx="12"/>
          <path className="furniture" d="M486 232h25v10h-25z M545 232h25v10h-25z M486 305h25v10h-25z M545 305h25v10h-25z"/>
          <text className="label" x="410" y="350">Ruang mentor</text>
        </g>
      </g>
      <g id="asrama" className="room" data-room-id="asrama" aria-label="03 Asrama">
        <title>03 · Asrama</title>
        <rect className="outline" x="54" y="426" width="278" height="170" rx="12" fill="#efe6e7"/>
        <g className="detail">
          <circle cx="80" cy="453" r="15" fill="#87464f"/><text className="number" x="80" y="458">03</text>
          <rect className="furniture" x="122" y="449" width="60" height="76" rx="5"/>
          <rect className="furniture" x="228" y="449" width="60" height="76" rx="5"/>
          <path d="M128 470h48 M234 470h48" stroke="#b0b0b0" strokeWidth="2"/>
          <text className="label" x="76" y="566">Asrama</text>
        </g>
      </g>
      <g id="kamar-mandi" className="room" data-room-id="kamar-mandi" aria-label="04 Kamar mandi">
        <title>04 · Kamar mandi</title>
        <rect className="outline" x="388" y="426" width="278" height="170" rx="12" fill="#e5edef"/>
        <g className="detail">
          <circle cx="414" cy="453" r="15" fill="#48646b"/><text className="number" x="414" y="458">04</text>
          <rect className="furniture" x="462" y="449" width="73" height="77" rx="4"/>
          <rect className="furniture" x="548" y="449" width="73" height="77" rx="4"/>
          <ellipse className="furniture" cx="498" cy="486" rx="15" ry="20"/>
          <ellipse className="furniture" cx="584" cy="486" rx="15" ry="20"/>
          <text className="label" x="410" y="566">Kamar mandi</text>
        </g>
      </g>
      <g id="pantry-dapur" className="room" data-room-id="pantry-dapur" aria-label="05 Pantry atau dapur">
        <title>05 · Pantry / dapur</title>
        <rect className="outline" x="54" y="644" width="278" height="170" rx="12" fill="#eeeade"/>
        <g className="detail">
          <circle cx="80" cy="671" r="15" fill="#776543"/><text className="number" x="80" y="676">05</text>
          <path className="furniture" d="M120 664h180v62h-24v-38H120z"/>
          <circle className="furniture" cx="145" cy="676" r="6"/><circle className="furniture" cx="166" cy="676" r="6"/>
          <rect className="furniture" x="157" y="716" width="79" height="24" rx="4"/>
          <text className="label" x="76" y="784">Pantry / dapur</text>
        </g>
      </g>
      <g id="aula" className="room" data-room-id="aula" aria-label="06 Aula">
        <title>06 · Aula</title>
        <rect className="outline" x="388" y="644" width="278" height="170" rx="12" fill="#e9e4ee"/>
        <g className="detail">
          <circle cx="414" cy="671" r="15" fill="#675278"/><text className="number" x="414" y="676">06</text>
          <rect className="furniture" x="464" y="664" width="152" height="24" rx="4"/>
          <path d="M473 709h133 M473 725h133 M473 741h133" stroke="#ad9eb9" strokeWidth="7" strokeLinecap="round"/>
          <text className="label" x="410" y="784">Aula</text>
        </g>
      </g>

      <rect x="340" y="836" width="40" height="20" fill="#fafafa"/>
      <path d="M348 858l12-12 12 12" fill="none" stroke="#d62232" strokeWidth="3"/>
      <text x="360" y="880" textAnchor="middle" className="caption">Pintu masuk ilustrasi</text>
      <text x="36" y="921" fontSize="14" fill="#454545">6 area donasi · Nomor dan nama membedakan setiap area</text>
      <text x="36" y="944" fontSize="12" fill="#737373">Posisi sementara, tidak berskala. Popup dihubungkan saat website dibuat.</text>
    </svg>
  );
}
