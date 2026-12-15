interface SectionRuleProps {
  label: string;
  surface?: 'light' | 'dark';
  intersection?: boolean;
  className?: string;
}

/**
 * Centered section heading flanked by horizontal rules.
 * When `intersection` is true, straddles the exact boundary between the
 * previous and next sections while keeping clear margins from viewport edges.
 */
export function SectionRule({
  label,
  surface = 'light',
  intersection = false,
  className = '',
}: SectionRuleProps) {
  return (
    <div
      className={[
        'section-rule',
        surface === 'dark' ? 'section-rule--dark' : '',
        intersection ? 'section-rule--intersection' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="section-rule__text">{label}</span>
    </div>
  );
}
