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
