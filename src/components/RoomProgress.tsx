import { formatRupiah, percentOf } from '../lib/utils';

interface ProgressBarProps {
  collected: number;
  target: number;
  label: string;
  size?: 'room' | 'need';
}

/** Confirmed donations against target. The asterisk points to the 24-hour confirmation note. */
export default function ProgressBar({ collected, target, label, size = 'room' }: ProgressBarProps) {
  const percent = percentOf(collected, target);
  return (
    <div className={`campus-progress campus-progress--${size}`}>
      {size === 'room' && (
        <div className="campus-progress__head">
          <span><b>{formatRupiah(collected)}</b> terkumpul<sup aria-hidden="true">*</sup></span>
          <strong>{percent}%</strong>
        </div>
      )}
      <div
        className="campus-progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}% — ${formatRupiah(collected)} dari ${formatRupiah(target)}`}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      {size === 'room' ? (
        <p className="campus-progress__target">dari target {formatRupiah(target)}</p>
      ) : (
        <p className="campus-progress__need">{formatRupiah(collected)} / {formatRupiah(target)} · {percent}%<sup aria-hidden="true">*</sup></p>
      )}
    </div>
  );
}
