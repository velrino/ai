import { useEffect, useState } from "react";
import Typewriter from "typewriter-effect";
import { useLanguage } from "@/shared/language/language";

const options = { delay: 14, cursor: "▍", skipAddStyles: true };

export function TypedReply({
  text,
  onComplete,
}: {
  text: string;
  onComplete: () => void;
}) {
  const { t } = useLanguage();
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaiting(false), 280);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <span aria-hidden="true" className="leading-relaxed">
      {waiting ? (
        <span
          className="inline-flex gap-1 rounded-full border px-3 py-2"
          title={t("agent.typing")}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-cyan-500 motion-safe:animate-bounce"
              style={{ animationDelay: i * 110 + "ms" }}
            />
          ))}
        </span>
      ) : (
        <Typewriter
          component="span"
          options={options}
          onInit={(writer) =>
            writer.typeString(text).callFunction(onComplete).start()
          }
        />
      )}
    </span>
  );
}
