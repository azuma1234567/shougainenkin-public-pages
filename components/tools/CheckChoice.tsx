/* 答えのボタン(高さ 56・2列)。質問と、結果の「シェアする」で使う。中身はラジオボタンなので、キーボードでも選べる */
export function Choice({ name, label, note, on, onChange }: { name: string; label: string; note?: string; on: boolean; onChange: () => void }) {
  return (
    <label className={on ? "is-on" : undefined}>
      <input type="radio" name={name} checked={on} onChange={onChange} />
      <span>
        {on ? <Check /> : null}
        <span>
          {label}
          {note ? <small>{note}</small> : null}
        </span>
      </span>
    </label>
  );
}

export function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3.5 9.5 L7.5 13 L14.5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
