import { ImageResponse } from 'next/og';
import { site } from '@/content/site';
import { hero, receipt } from '@/content/home';
import { COUPON_PCT, money, price } from '@/lib/lab/checkout';
import { plainText } from '@/lib/accents';

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// ImageResponse renders outside the page, so CSS variables cannot reach it.
// These mirror the dark TPH tokens named on each line.
const c = {
  ground: '#141414', // off-token: OG render, mirrors --color-surface-0
  fgHi: '#ffffff', // off-token: OG render, mirrors --color-fg-hi
  muted: '#a1a1aa', // off-token: OG render, mirrors --color-fg-muted
};

const order = price(2, COUPON_PCT, '1.0');
const lines = [
  [receipt.lines.subtotal, money(order.subtotal)],
  [receipt.lines.discount, `−${money(order.discount)}`],
  [receipt.lines.vat, money(order.vat)],
  [receipt.lines.total, money(order.total)],
];

// The link preview is the hero in small: the title and the receipt to solve.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 64,
          background: c.ground,
          color: c.fgHi,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 580 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 72, fontWeight: 600, letterSpacing: -3, lineHeight: 1.05 }}>
            {hero.title.map(plainText).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <div style={{ marginTop: 36, fontSize: 30, color: c.fgHi }}>{site.name}</div>
          <div style={{ marginTop: 6, fontSize: 30, color: c.muted }}>{`${site.role}, ${site.location}`}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', width: 460, padding: 36, background: c.fgHi, color: c.ground }}>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>{receipt.title}</div>
          <div style={{ marginTop: 10, marginBottom: 20, fontSize: 22 }}>{receipt.brief}</div>
          {lines.map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 21 }}>
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
