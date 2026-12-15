import { ImageResponse } from 'next/og';

export const alt = "RummerLab - Dr Jodie Rummer's Marine Science Lab";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 84px',
          background:
            'linear-gradient(135deg, #020617 0%, #0c4a6e 55%, #0e7490 100%)',
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '6px',
              borderRadius: '9999px',
              background: '#38bdf8',
            }}
          />
          <span
            style={{
              fontSize: '24px',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#bae6fd',
            }}
          >
            James Cook University · Marine Biology
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
          }}
        >
          <div
            style={{
              fontSize: '84px',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              color: '#ffffff',
            }}
          >
            RummerLab
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 500,
              lineHeight: 1.3,
              color: '#e0f2fe',
              maxWidth: '920px',
            }}
          >
            Fish Physiology, Marine Conservation & Climate Change Research
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(186, 230, 253, 0.25)',
            paddingTop: '28px',
            fontSize: '24px',
            color: '#bae6fd',
          }}
        >
          <span>Professor Jodie L. Rummer</span>
          <span>rummerlab.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
