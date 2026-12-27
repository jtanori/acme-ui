"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

type ComboboxFilter = (option: ComboboxOption, query: string) => boolean;

interface ComboboxProps
  extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "children"> {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loading?: boolean;
  loadingMessage?: string;
  error?: string;
  shouldFilter?: boolean;
  filter?: ComboboxFilter;
  onSearchChange?: (query: string) => void;
  className?: string;
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}

function defaultFilter(option: ComboboxOption, query: string) {
  const needle = normalize(query.trim());
  if (!needle) return true;
  return normalize([option.label, option.description ?? ""].join(" ")).includes(needle);
}

/**
 * Combobox editable de selección simple sobre tokens semánticos y Popover.
 * Mantiene el foco en el input, expone patrón WAI-ARIA (combobox + listbox +
 * aria-activedescendant) y delega async/validación/timezone al consumidor.
 */
const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      defaultValue = "",
      onValueChange,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      placeholder = "Seleccionar…",
      searchPlaceholder,
      emptyMessage = "Sin resultados.",
      loading = false,
      loadingMessage = "Cargando opciones…",
      error,
      shouldFilter = true,
      filter = defaultFilter,
      onSearchChange,
      className,
      disabled = false,
      id,
      name,
      onKeyDown,
      onFocus,
      "aria-label": ariaLabel,
      "aria-invalid": ariaInvalid,
      "aria-describedby": ariaDescribedBy,
      ...inputProps
    },
    ref
  ) => {
    const generatedId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const inputId = id ?? `combobox-${generatedId}`;
    const listboxId = `${inputId}-listbox`;
    const errorId = `${inputId}-error`;
    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isOpen = openProp ?? uncontrolledOpen;
    const openRef = React.useRef(isOpen);
    openRef.current = isOpen;

    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const currentValue = value ?? uncontrolledValue;
    const [query, setQuery] = React.useState("");
    const [activeValue, setActiveValue] = React.useState<string | undefined>(undefined);

    const selectedOption = React.useMemo(
      () => options.find((option) => option.value === currentValue),
      [options, currentValue]
    );

    const filteredOptions = React.useMemo(() => {
      if (!shouldFilter || !query.trim()) return options;
      return options.filter((option) => filter(option, query));
    }, [filter, options, query, shouldFilter]);

    const enabledOptions = React.useMemo(
      () => filteredOptions.filter((option) => !option.disabled),
      [filteredOptions]
    );

    const activeOption = React.useMemo(() => {
      if (!isOpen) return undefined;
      return (
        enabledOptions.find((option) => option.value === activeValue) ??
        enabledOptions.find((option) => option.value === currentValue) ??
        enabledOptions[0]
      );
    }, [activeValue, currentValue, enabledOptions, isOpen]);

    const showListbox = isOpen && !loading && !error;
    const activeOptionIndex = activeOption
      ? filteredOptions.findIndex((option) => option.value === activeOption.value)
      : -1;
    const activeOptionId =
      showListbox && activeOptionIndex >= 0
        ? `${inputId}-option-${activeOptionIndex}`
        : undefined;

    const updateQuery = React.useCallback(
      (next: string) => {
        setQuery(next);
        onSearchChange?.(next);
      },
      [onSearchChange]
    );

    const openPopup = React.useCallback(
      (initialActive?: string) => {
        if (disabled) return;
        if (!openRef.current) {
          openRef.current = true;
          if (openProp === undefined) setUncontrolledOpen(true);
          onOpenChange?.(true);
          if (query !== "") updateQuery("");
        }
        setActiveValue(initialActive);
      },
      [disabled, onOpenChange, openProp, query, updateQuery]
    );

    const closePopup = React.useCallback(() => {
      if (!openRef.current) return;
      openRef.current = false;
      if (openProp === undefined) setUncontrolledOpen(false);
      onOpenChange?.(false);
      if (query !== "") updateQuery("");
      setActiveValue(undefined);
    }, [onOpenChange, openProp, query, updateQuery]);

    const handleOpenChange = React.useCallback(
      (next: boolean) => {
        if (next) openPopup();
        else closePopup();
      },
      [closePopup, openPopup]
    );

    const selectOption = React.useCallback(
      (option: ComboboxOption) => {
        if (option.disabled) return;
        if (value === undefined) setUncontrolledValue(option.value);
        onValueChange?.(option.value);
        inputRef.current?.focus();
        closePopup();
      },
      [closePopup, onValueChange, value]
    );

    React.useEffect(() => {
      if (!activeOptionId) return;
      document.getElementById(activeOptionId)?.scrollIntoView({ block: "nearest" });
    }, [activeOptionId]);

    const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      if (!event.defaultPrevented && !disabled) openPopup();
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled) return;
      const next = event.target.value;
      setQuery(next);
      onSearchChange?.(next);
      setActiveValue(undefined);
      if (!openRef.current) {
        openRef.current = true;
        if (openProp === undefined) setUncontrolledOpen(true);
        onOpenChange?.(true);
      }
    };

    const handleClick = () => {
      if (!disabled && !openRef.current) openPopup();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!openRef.current) {
          openPopup();
        } else if (enabledOptions.length > 0) {
          const index = activeOption ? enabledOptions.indexOf(activeOption) : -1;
          const next =
            enabledOptions[Math.min(index + 1, enabledOptions.length - 1)] ?? enabledOptions[0];
          setActiveValue(next.value);
        }
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!openRef.current) {
          const last = enabledOptions[enabledOptions.length - 1];
          openPopup(last?.value);
        } else if (enabledOptions.length > 0) {
          const index = activeOption ? enabledOptions.indexOf(activeOption) : enabledOptions.length;
          const previous = enabledOptions[Math.max(index - 1, 0)];
          setActiveValue(previous.value);
        }
        return;
      }

      if (event.key === "Enter" && openRef.current && activeOption) {
        event.preventDefault();
        selectOption(activeOption);
        return;
      }

      if (event.key === "Escape" && openRef.current) {
        event.preventDefault();
        event.stopPropagation();
        closePopup();
        return;
      }

      if (event.key === "Tab" && openRef.current) {
        closePopup();
      }
    };

    const inputValue = isOpen ? query : (selectedOption?.label ?? "");
    const activePlaceholder = isOpen ? (searchPlaceholder ?? placeholder) : placeholder;
    const describedBy =
      [ariaDescribedBy, isOpen && error ? errorId : undefined].filter(Boolean).join(" ") ||
      undefined;

    return (
      <div
        ref={rootRef}
        data-slot="combobox"
        data-open={isOpen || undefined}
        data-disabled={disabled || undefined}
        className={cn("relative w-full", className)}
      >
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
          <PopoverAnchor className="relative">
            <input
              {...inputProps}
              ref={setInputRef}
              id={inputId}
              type="text"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              aria-label={ariaLabel}
              aria-expanded={isOpen}
              aria-controls={showListbox ? listboxId : undefined}
              aria-haspopup="listbox"
              aria-autocomplete="list"
              aria-activedescendant={activeOptionId}
              aria-invalid={ariaInvalid || (error ? true : undefined)}
              aria-describedby={describedBy}
              aria-busy={loading || undefined}
              disabled={disabled}
              placeholder={activePlaceholder}
              value={inputValue}
              onChange={handleChange}
              onFocus={handleFocus}
              onClick={handleClick}
              onKeyDown={handleKeyDown}
              data-slot="combobox-input"
              className={cn(
                "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent py-1 pl-3 pr-8 text-sm shadow-sm transition-colors",
                "placeholder:text-muted-foreground",
                "focus-visible:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
                "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
              )}
            />
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </PopoverAnchor>

          <PopoverContent
            role="presentation"
            align="start"
            sideOffset={4}
            className="w-(--radix-popover-trigger-width) min-w-56 p-1"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onPointerDownOutside={(event) => {
              const target = event.target as Node | null;
              if (target && rootRef.current?.contains(target)) {
                event.preventDefault();
              }
            }}
          >
            {loading ? (
              <div
                role="status"
                data-slot="combobox-loading"
                className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground"
              >
                <Spinner aria-hidden="true" className="size-4" />
                <span>{loadingMessage}</span>
              </div>
            ) : error ? (
              <p
                id={errorId}
                role="alert"
                data-slot="combobox-error"
                className="px-2 py-1.5 text-sm text-destructive"
              >
                {error}
              </p>
            ) : showListbox ? (
              <div
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel ?? "Opciones"}
                data-slot="combobox-listbox"
                className="max-h-72 overflow-y-auto scroll-py-2"
              >
                {filteredOptions.length === 0 ? (
                  <div
                    role="option"
                    aria-disabled="true"
                    aria-selected="false"
                    data-slot="combobox-empty"
                    className="px-2 py-4 text-center text-sm text-muted-foreground"
                  >
                    {emptyMessage}
                  </div>
                ) : (
                  filteredOptions.map((option, index) => {
                    const isSelected = option.value === currentValue;
                    const isActive = option.value === activeOption?.value;
                    return (
                      <div
                        key={option.value}
                        id={`${inputId}-option-${index}`}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={option.disabled || undefined}
                        data-slot="combobox-option"
                        data-selected={isSelected || undefined}
                        data-active={isActive || undefined}
                        data-disabled={option.disabled || undefined}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => {
                          if (!option.disabled) setActiveValue(option.value);
                        }}
                        onClick={() => selectOption(option)}
                        className={cn(
                          "flex w-full cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none",
                          "data-[active=true]:bg-accent data-[active=true]:text-accent-foreground",
                          "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50"
                        )}
                      >
                        <div className="grid min-w-0 gap-0.5">
                          <span className="truncate">{option.label}</span>
                          {option.description && (
                            <span className="truncate text-xs text-muted-foreground">
                              {option.description}
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <Check aria-hidden="true" className="ml-auto size-4 shrink-0" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : null}
          </PopoverContent>
        </Popover>

        {name && (
          <input
            type="hidden"
            name={name}
            value={currentValue}
            disabled={disabled}
            data-slot="combobox-value"
          />
        )}
      </div>
    );
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
export type { ComboboxOption, ComboboxProps, ComboboxFilter };
