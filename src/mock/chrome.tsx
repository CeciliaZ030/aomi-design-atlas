/** The Atlas's own page furniture. It keeps one look whichever component set is on show. */
import { useId, type ReactNode } from "react";

export const Star = () => <b aria-hidden className="a-star" />;
export const Mono = ({ children, star }: { children: ReactNode; star?: boolean }) => <small className="a-mono">{star && <Star />}{children}</small>;
export function Pills<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
  const name = useId();
  return (
    <fieldset className="a-pills"><legend className="sr-only">{label}</legend>
      {options.map((option) => <label key={option.value}><input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} /><span>{option.label}</span></label>)}
    </fieldset>
  );
}
export function Chapter({ id, no, of, title, intro, children }: { id: string; no: number; of: number; title: string; intro: string; children: ReactNode }) {
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="a-chapter">
      <div className="a-head"><div><Mono star>Chapter {two(no)}<span>/</span>{two(of)}</Mono><h2 id={`${id}-title`}>{title}</h2></div><p>{intro}</p></div>
      {children}
    </section>
  );
}
/** The same fine film grain the Atlas lays over its pictures. */
export function layGrain() {
  const canvas = Object.assign(document.createElement("canvas"), { width: 220, height: 220 }), c = canvas.getContext("2d");
  if (!c) return;
  const image = c.createImageData(220, 220); let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < image.data.length; i += 4) { image.data[i] = image.data[i + 1] = image.data[i + 2] = random() > 0.5 ? 255 : 0; image.data[i + 3] = random() * 25; }
  c.putImageData(image, 0, 0);
  document.documentElement.style.setProperty("--a-grain", `url(${canvas.toDataURL()})`);
}
