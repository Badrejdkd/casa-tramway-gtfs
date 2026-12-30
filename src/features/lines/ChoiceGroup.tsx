interface Props<T extends string | number> {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}

/** Choix exclusif sous forme de boutons, utilisable au clavier. */
export function ChoiceGroup<T extends string | number>(props: Props<T>) {
  const { label, options, value, onChange } = props;
  return (
    <div role="group" aria-label={label} className="lines-choices">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="lines-choice"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
