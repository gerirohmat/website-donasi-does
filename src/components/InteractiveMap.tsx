import { SCHOOL_MAP_MARKERS } from '../domain/school-map';

interface InteractiveMapProps {
  onRoomClick: (roomId: string) => void;
  selectedRoomId?: string | null;
}

export default function InteractiveMap({ onRoomClick, selectedRoomId }: InteractiveMapProps) {
  return (
    <figure className="school-map" aria-label="Peta sekolah DOES University">
      <div className="school-map__canvas">
        <img
          src={`${import.meta.env.BASE_URL}maps/map-sekolah.png`}
          alt="Denah sekolah DOES University dilihat dari atas"
          width="1840"
          height="1840"
          className="school-map__image"
          decoding="async"
        />
        {SCHOOL_MAP_MARKERS.map((marker) => (
          <button
            key={marker.id}
            type="button"
            className="school-map__marker"
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            onClick={() => onRoomClick(marker.roomId)}
            aria-label={`Lihat detail ${marker.accessibleName}`}
            aria-pressed={selectedRoomId === marker.roomId}
          >
            <span className="school-map__dot" aria-hidden="true" />
            <span className="school-map__label">{marker.label}</span>
          </button>
        ))}
      </div>
      <figcaption className="school-map__caption">
        Klik titik merah atau nama ruangan untuk melihat kebutuhan dan detail donasi.
      </figcaption>
    </figure>
  );
}
