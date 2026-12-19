import { Bitcoin } from "lucide-react"

export function BitcoinStack() {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 420" className="mx-auto w-full max-w-md">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1.2" fill="#d4d4d4" />
        </pattern>
        <linearGradient id="coin" x2="0.8" y2="1">
          <stop stopColor="#ffad46" />
          <stop offset="1" stopColor="#ff630e" />
        </linearGradient>
      </defs>
      <rect width="480" height="420" fill="url(#dots)" />
      <g stroke="#242424" strokeWidth="2" strokeLinejoin="round">
        {[278, 218, 158].map((y, i) => (
          <g key={y} transform={`translate(240 ${y})`}>
            <path d="M-166 0v18L0 107l166-89V0" fill={i === 2 ? "#ea580c" : "#dedede"} />
            <path d="M0 89v18l166-89V0Z" fill="#242424" />
            <path d="M0-89 166 0 0 89-166 0Z" fill={i === 2 ? "url(#coin)" : "#fff"} />
            {[-133,-121,-109].map(x => <path key={x} d={`M${x} ${94+x*0.536}v7`} />)}
          </g>
        ))}
      </g>
      <g transform="translate(240 158) scale(1 .64) rotate(-18)">
        <circle r="82" fill="none" stroke="white" strokeWidth="4" />
        <Bitcoin x="-60" y="-60" width="120" height="120" color="white" strokeWidth="2.6" />
      </g>
    </svg>
  )
}
