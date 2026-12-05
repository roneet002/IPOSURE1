interface Props {
  num?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

/**
 * IPOSURE1 numbered heading: red left bar + "N. Title" + chhota subtitle,
 * right side me section link.
 */
export default function SectionHeading({ num, title, subtitle, right }: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="border-l-[3px] border-brand pl-3">
        <h2 className="text-[17px] font-extrabold tracking-tight text-ink">
          {num ? `${num}. ${title}` : title}
        </h2>
        {subtitle && <p className="mt-0.5 text-[10px] text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
