import { useEffect, useRef } from "react";

type Props = {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  editable?: boolean;
  as?: "div" | "span" | "p" | "h1";
  placeholder?: string;
};

/**
 * Inline-editable text node. Keeps the DOM text in sync with props without
 * clobbering the caret while the user is typing.
 */
export function Editable({
  value,
  onChange,
  className,
  editable = true,
  as = "div",
  placeholder,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.textContent !== value && document.activeElement !== el) {
      el.textContent = value;
    }
  }, [value]);

  const Tag = as as "div";

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      contentEditable={editable}
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      onBlur={(e) => onChange(e.currentTarget.textContent ?? "")}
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
