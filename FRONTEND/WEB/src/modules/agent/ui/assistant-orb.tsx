import { useId } from "react";
import styles from "./assistant-orb.module.css";

export function AssistantOrb({ size = 56 }: { size?: number }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      className={styles.orb}
      data-still={size <= 24 || undefined}
      viewBox="0 0 100 100"
    >
      <defs>
        <radialGradient id={id} cx=".38" cy=".25" r=".8">
          <stop stopColor="#a5ffff" />
          <stop offset=".29" stopColor="#19e5f7" />
          <stop offset=".64" stopColor="#009fc2" />
          <stop offset=".87" stopColor="#035474" />
          <stop offset="1" stopColor="#38e8fc" />
        </radialGradient>
        <radialGradient id={id + "-core"}>
          <stop stopColor="white" />
          <stop offset=".28" stopColor="#cfffff" />
          <stop offset="1" stopColor="#04faff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${id})`} />
      <circle
        className={styles.core}
        cx="50"
        cy="50"
        r="28"
        fill={`url(#${id}-core)`}
      />
      <g className={styles.orbits} fill="none" stroke="#efffff">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="50"
            rx="39"
            ry="16"
            transform={`rotate(${i * 15} 50 50)`}
            strokeWidth="1.45"
            opacity={0.22 + i * 0.055}
          />
        ))}
        <circle cx="89" cy="50" r="3.4" fill="white" />
      </g>
    </svg>
  );
}
