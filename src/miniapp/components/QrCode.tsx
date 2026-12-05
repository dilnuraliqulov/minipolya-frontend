import { useMemo } from 'react'
import { encodeQr } from '../lib/qr'

/** Light modules around the code, as the standard asks, so a camera finds its edge. */
const QUIET_ZONE = 4

/**
 * A QR code of `value` as one SVG path — dark modules on the fixed light `--qr-bg` in both
 * themes (an inverted code does not scan everywhere). Crisp at any size; `label` is read
 * out instead of the picture.
 */
export function QrCode({
  value,
  size = 200,
  label,
}: {
  value: string
  size?: number
  label: string
}) {
  const { path, extent } = useMemo(() => {
    const grid = encodeQr(value)
    let d = ''
    grid.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`
      }),
    )
    return { path: d, extent: grid.length + QUIET_ZONE * 2 }
  }, [value])
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${extent} ${extent}`}
      shapeRendering="crispEdges"
      className="rounded-lg"
      style={{ background: 'var(--qr-bg)' }}
    >
      <path d={path} style={{ fill: 'var(--qr-fg)' }} />
    </svg>
  )
}
