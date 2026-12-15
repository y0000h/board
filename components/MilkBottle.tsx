// 우유병 그림 (우리가 새로 그린 SVG). 움직임은 Hero 가 맡고, 여기는 그림만 그린다.
// count: 상표 아래 적을 한마디 개수 (아직 못 불러왔으면 null)

const BODY =
  "M66 54 L134 54 L134 96 C134 122 170 134 170 180 L170 384 C170 404 156 416 136 416 " +
  "L64 416 C44 416 30 404 30 384 L30 180 C30 134 66 122 66 96 Z";

// 해 그림의 햇살 8개
const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

export default function MilkBottle({ count }: { count: number | null }) {
  return (
    <svg viewBox="0 0 200 420" width="100%" height="100%" aria-hidden="true" overflow="visible">
      <defs>
        <clipPath id="bottle-inside">
          <path d={BODY} />
        </clipPath>
        {/* 우유: 가운데가 하얗고 양옆은 살짝 그늘 → 둥근 병처럼 보이게 */}
        <linearGradient id="milk-fill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e9dfc3" />
          <stop offset="0.3" stopColor="#ffffff" />
          <stop offset="0.62" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2d5b2" />
        </linearGradient>
        <linearGradient id="cap-fill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#1c130a" />
          <stop offset="0.35" stopColor="#4a3824" />
          <stop offset="1" stopColor="#1c130a" />
        </linearGradient>
      </defs>

      {/* 병 바닥 그림자 */}
      <ellipse cx="100" cy="414" rx="66" ry="9" fill="rgba(120, 75, 0, 0.35)" />

      {/* 유리병 (속이 비치는 유리) */}
      <path d={BODY} fill="rgba(255, 255, 255, 0.28)" />

      {/* 병 속 우유 */}
      <g clipPath="url(#bottle-inside)">
        <rect x="0" y="132" width="200" height="300" fill="url(#milk-fill)" />
        <ellipse cx="100" cy="132" rx="72" ry="7" fill="#ffffff" />
        <ellipse cx="100" cy="134" rx="72" ry="5" fill="none" stroke="#e8dcbc" strokeWidth="1.5" />
      </g>

      {/* 유리 테두리와 반짝임 */}
      <path d={BODY} fill="none" stroke="rgba(255, 255, 255, 0.85)" strokeWidth="2.5" />
      <path d="M46 196 C46 166 60 146 74 134" stroke="#fff" strokeOpacity="0.9" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M44 214 L44 372" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
      <path d="M156 220 L156 360" stroke="#c9b27a" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />

      {/* 목 고리 + 검은 뚜껑 */}
      <rect x="62" y="48" width="76" height="9" rx="4.5" fill="rgba(255, 255, 255, 0.75)" />
      <rect x="58" y="4" width="84" height="46" rx="12" fill="url(#cap-fill)" />
      {[70, 82, 94, 106, 118, 130].map((x) => (
        <line key={x} x1={x} y1="12" x2={x} y2="42" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
      ))}
      <rect x="64" y="9" width="18" height="34" rx="6" fill="#fff" fillOpacity="0.14" />

      {/* 상표: 해 + 우리반 + 방명록 우유 */}
      <g transform="translate(100 196)">
        {RAYS.map((a, i) => (
          <line
            key={i}
            x1={Math.cos(a) * 19}
            y1={Math.sin(a) * 19}
            x2={Math.cos(a) * 27}
            y2={Math.sin(a) * 27}
            stroke="#f5b800"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        <circle r="14" fill="#f5b800" />
      </g>
      <text x="100" y="268" textAnchor="middle" fontSize="42" fill="#2a1d0f" style={{ fontFamily: "var(--font-display)" }}>
        우리반
      </text>
      <text x="100" y="294" textAnchor="middle" fontSize="15" letterSpacing="3" fill="#2a1d0f" style={{ fontFamily: "var(--font-display)" }}>
        방명록 우유
      </text>
      <line x1="58" y1="306" x2="142" y2="306" stroke="#2a1d0f" strokeWidth="2" />
      <text x="100" y="326" textAnchor="middle" fontSize="12" letterSpacing="1" fill="#5e4824" style={{ fontFamily: "var(--font-display)" }}>
        {count === null ? "갓 짠 한마디" : `한마디 ${count}개 담김`}
      </text>
    </svg>
  );
}
