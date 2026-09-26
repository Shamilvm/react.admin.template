import * as React from "react";
import { X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Popover, PopoverLabel } from "@/components/ui/popover";
import { useT } from "@/i18n";
import { CONTACT_LIST, type MailContact } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { isValidEmail } from "./mail-utils";

export interface RecipientInputProps {
  value: MailContact[];
  onChange: (value: MailContact[]) => void;
  label: string;
  placeholder?: string;
  autoFocus?: boolean;
  inputRef?: React.RefObject<HTMLInputElement>;
  className?: string;
}

export function RecipientInput({ value, onChange, label, placeholder, autoFocus, inputRef, className }: RecipientInputProps) {
  const t = useT();
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const localRef = React.useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;
  const listId = React.useId();
  const [text, setText] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);

  const q = text.trim().toLowerCase();
  const suggestions = q
    ? CONTACT_LIST.filter(
        (c) =>
          !value.some((v) => v.email === c.email) &&
          (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)),
      ).slice(0, 6)
    : [];
  const open = focused && suggestions.length > 0;

  const add = (contact: MailContact) => {
    if (!value.some((v) => v.email.toLowerCase() === contact.email.toLowerCase())) onChange([...value, contact]);
    setText("");
    setHighlight(0);
  };

  const commit = () => {
    const raw = text.trim().replace(/[,;]$/, "");
    if (!raw) return false;
    const match = CONTACT_LIST.find((c) => c.email.toLowerCase() === raw.toLowerCase());
    add(match ?? { name: raw, email: raw });
    return true;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setHighlight((h) => (h + (e.key === "ArrowDown" ? 1 : suggestions.length - 1)) % suggestions.length);
      return;
    }
    if (e.key === "Enter" || e.key === "," || e.key === ";" || (e.key === "Tab" && text.trim())) {
      if (open) {
        e.preventDefault();
        add(suggestions[highlight] ?? suggestions[0]);
      } else if (commit()) {
        e.preventDefault();
      }
      return;
    }
    if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
      return;
    }
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setText("");
    }
  };

  return (
    <div
      ref={wrapperRef}
      onClick={() => ref.current?.focus()}
      className={cn("flex min-w-0 flex-1 cursor-text flex-wrap items-center gap-1 py-1", className)}
    >
      {value.map((r) => {
        const invalid = !isValidEmail(r.email);
        const name = r.name || r.email;
        return (
          <span
            key={r.email}
            title={invalid ? t("mail.composer.invalidEmail") : r.email}
            className={cn(
              "inline-flex max-w-full items-center gap-1.5 rounded-full border py-0.5 pe-1 ps-0.5 text-xs",
              invalid ? "border-destructive/40 bg-destructive/10 text-destructive" : "bg-muted/60",
            )}
          >
            <Avatar name={name} size="xs" className="!size-5 text-[9px]" />
            <span className="truncate">{name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(value.filter((v) => v.email !== r.email));
              }}
              aria-label={t("mail.composer.removeRecipient", { name })}
              className="flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </span>
        );
      })}
      <input
        ref={ref}
        value={text}
        autoFocus={autoFocus}
        onChange={(e) => {
          setText(e.target.value);
          setHighlight(0);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          commit();
        }}
        placeholder={value.length ? undefined : placeholder}
        aria-label={label}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className="h-7 min-w-[8rem] flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      <Popover
        open={open}
        onOpenChange={(o) => !o && setText("")}
        anchorRef={wrapperRef}
        className="w-72"
        aria-label={t("mail.composer.suggestions")}
      >
        <PopoverLabel>{t("mail.composer.suggestions")}</PopoverLabel>
        <ul id={listId} role="listbox">
          {suggestions.map((c, i) => (
            <li
              key={c.email}
              role="option"
              aria-selected={i === highlight}
              onMouseDown={(e) => {
                e.preventDefault();
                add(c);
              }}
              onMouseEnter={() => setHighlight(i)}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-1.5",
                i === highlight && "bg-accent",
              )}
            >
              <Avatar name={c.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{c.name}</p>
                <p className="truncate text-xs text-muted-foreground">{c.email}</p>
              </div>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
