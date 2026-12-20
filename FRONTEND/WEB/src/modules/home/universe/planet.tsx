import { useId } from "react";
import type { PlanetId } from "./adapter";

export const colors = {
  mercury: ["#dedbd8", "#6e605c"],
  venus: ["#fff6be", "#d67932"],
  earth: ["#86f7cb", "#1359ba"],
  mars: ["#ffb57f", "#9a3420"],
  jupiter: ["#fee1c6", "#b37859"],
  saturn: ["#ffe6b1", "#ad7657"],
  uranus: ["#baffff", "#449cbb"],
  neptune: ["#709dff", "#1a36ae"],
};

export function PlanetArt({ id }: { id: PlanetId }) {
  const uid = useId();
  const [light, shade] = colors[id];
  const banded = ["saturn", "jupiter", "uranus", "neptune"].includes(id);
  const ringed = id === "saturn";
  function rings(front: boolean) {
    return (
      <g clipPath={front ? `url(#${uid}front)` : undefined}>
        {Array.from({ length: 52 }, (_, i) => (
          <ellipse
            key={i}
            cx="300"
            cy="300"
            rx={174 + i * 2.1}
            ry={39 + i * 0.46}
            fill="none"
            stroke={i % 3 === 0 ? "#e7bc8c" : "#fff0d1"}
            strokeWidth={i % 4 === 0 ? 1 : 2}
            opacity={i > 34 && i < 39 ? 0.06 : 0.34 + 0.22 * Math.sin(i * 0.45)}
          />
        ))}
      </g>
    );
  }
  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      className="w-full overflow-visible"
    >
      <defs>
        <clipPath id={uid + "front"}>
          <rect y="300" width="600" height="300" />
        </clipPath>
        <clipPath id={uid + "disk"}>
          <circle cx="300" cy="300" r="136" />
        </clipPath>
        <radialGradient id={uid + "light"} cx=".24" cy=".18" r=".81">
          <stop stopColor="#fff8ec" stopOpacity=".45" />
          <stop offset=".44" stopColor="#391432" stopOpacity="0" />
          <stop offset=".85" stopColor="#0c0921" stopOpacity=".7" />
          <stop offset="1" stopColor="#08071a" stopOpacity=".98" />
        </radialGradient>
        <filter
          id={uid + "clouds"}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency={banded ? ".014 .2" : ".026"}
            numOctaves="4"
            seed={id.length}
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 -1.6"
          />
        </filter>
      </defs>
      <g
        transform={`rotate(-23 300 300) translate(300 300) scale(${ringed ? 1 : 1.61}) translate(-300 -300)`}
      >
        {ringed && rings(false)}
        <g clipPath={`url(#${uid}disk)`}>
          <circle cx="300" cy="300" r="136" fill={shade} />
          {banded &&
            Array.from({ length: 44 }, (_, i) => (
              <path
                key={i}
                d={`M150 ${148 + i * 7}q150 38 300 0`}
                stroke={light}
                strokeWidth="8"
                fill="none"
                opacity={
                  0.53 + 0.27 * Math.sin(i * 0.74) + 0.14 * Math.cos(i * 2.7)
                }
              />
            ))}
          <rect
            x="158"
            y="158"
            width="284"
            height="284"
            fill={light}
            filter={`url(#${uid}clouds)`}
            opacity={banded ? 0.21 : 0.52}
          />
          {id === "jupiter" && (
            <ellipse
              cx="239"
              cy="349"
              rx="26"
              ry="10"
              fill="#ad5031"
              opacity=".7"
            />
          )}
          <circle
            cx="300"
            cy="300"
            r="136"
            fill={`url(#${uid}light)`}
            stroke={light}
            strokeOpacity=".5"
            strokeWidth="2"
          />
        </g>
        {ringed && rings(true)}
      </g>
    </svg>
  );
}
