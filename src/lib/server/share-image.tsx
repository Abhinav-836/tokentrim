import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const IMAGE_SIZE = { width: 1200, height: 630 };
const INK = '#13213a';
const MUTED = '#4d5b6e';
const PEN = '#c21f3a';

/** The picture chat apps show for a link: the old bill struck out in red pen, the new one beside it. */
export async function shareImage({ before, after, line }: { before?: string; after: string; line: string }): Promise<ImageResponse> {
  const font = await readFile(join(process.cwd(), 'src/assets/schibsted-grotesk-800.woff'));
  const long = (before?.length ?? 0) + after.length;
  const size = before ? (long > 15 ? 124 : 160) : 92;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#e6ebef', padding: 48, fontFamily: 'Schibsted', color: INK }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#fff', border: '2px solid #c5cfd9', padding: 56 }}>
          <div style={{ display: 'flex', fontSize: 40 }}>
            Token<span style={{ position: 'relative', display: 'flex' }}>Trim<Stroke top={26} height={5} /></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', fontSize: size, letterSpacing: '-0.045em', lineHeight: 1.05 }}>
            {before && (
              <span style={{ position: 'relative', display: 'flex', color: '#6d7a8a', marginRight: 44 }}>
                {before}
                <Stroke top={size * 0.54} height={size * 0.075} />
              </span>
            )}
            {after}
          </div>
          <div style={{ display: 'flex', fontSize: 40, color: MUTED, letterSpacing: '-0.01em' }}>{line}</div>
        </div>
      </div>
    ),
    { ...IMAGE_SIZE, fonts: [{ name: 'Schibsted', data: font, weight: 800, style: 'normal' }] },
  );
}

function Stroke({ top, height }: { top: number; height: number }) {
  return <span style={{ position: 'absolute', left: -6, right: -6, top, height, background: PEN, transform: 'rotate(-4deg)' }} />;
}
