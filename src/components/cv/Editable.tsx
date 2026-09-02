import { useEffect, useRef, type CSSProperties, type Ref } from "react";

type Props = {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  style?: CSSProperties;
  editable?: boolean;
  as?: "div" | "span" | "p";
};

/**
 * Inline-editable text node. Keeps the DOM text in sync with props without
 * clobbering the caret while the user is typing.
 */
export function Editable({
  value,
  onChange,
  className,
  style,
  editable = true,
  as = "div",
}: Props) {
  const ref = useRef<HTMLDivElement | HTMLSpanElement | HTMLParagraphElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.textContent !== value && document.activeElement !== el) {
      el.textContent = value;
    }
  }, [value]);

  const Tag = as;

  return (
    <Tag
      ref={ref as Ref<never>}
      className={className}
      style={style}
      contentEditable={editable}
      suppressContentEditableWarning
      spellCheck={false}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
        }
      }}
      onInput={(e) => onChange(e.currentTarget.textContent ?? "")}
    >
      {value}
    </Tag>
  );
}
