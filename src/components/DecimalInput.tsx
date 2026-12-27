import { useEffect, useState } from 'preact/hooks';

interface Props {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  class?: string;
  style?: Record<string, string>;
  placeholder?: string;
  'aria-label'?: string;
}

const parse = (raw: string): number | undefined => {
  const n = Number(raw.replace(',', '.'));
  return raw.trim() === '' || !Number.isFinite(n) ? undefined : n;
};

/**
 * Numero con decimali. Non è type="number": con la tastiera italiana la virgola
 * lì dentro dà valore vuoto, e un input controllato riscriverebbe «62.» in «62»
 * mangiandosi il separatore mentre lo digiti. Qui il testo resta quello scritto
 * e si accettano sia virgola sia punto.
 */
export function DecimalInput({ value, onChange, ...rest }: Props) {
  const [text, setText] = useState(value == null ? '' : String(value).replace('.', ','));

  // Valore cambiato da fuori (serie extra, altro esercizio): riallinea il testo.
  useEffect(() => {
    if (parse(text) !== value) setText(value == null ? '' : String(value).replace('.', ','));
  }, [value]);

  return (
    <input
      {...rest}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={text}
      onInput={(e) => {
        const raw = (e.target as HTMLInputElement).value.replace(/[^\d.,]/g, '');
        setText(raw);
        onChange(parse(raw));
      }}
    />
  );
}
