import {
  useId,
  useContext,
  useState,
  useLayoutEffect,
  type ComponentProps,
} from "react";
import { cn } from "../../utils/cn.js";
import { Label, type LabelProps } from "../Label.js";
import { FieldContext } from "./FieldContext.js";

export type FormProps = ComponentProps<"form">;
export function Form({ className, ...props }: FormProps) {
  return (
    <form {...props} className={cn("swell:grid swell:gap-4", className)} />
  );
}

export type FieldProps = ComponentProps<"div"> & { invalid?: boolean };
export function Field({ id, invalid, className, ...props }: FieldProps) {
  const generated = useId();
  const [controlId, setControlId] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [error, setError] = useState<string>();
  return (
    <FieldContext.Provider
      value={{
        id: id ?? generated,
        invalid,
        controlId,
        description,
        error,
        setControlId,
        setDescription,
        setError,
      }}
    >
      <div
        {...props}
        className={cn(
          "swell:flex swell:min-w-0 swell:flex-col swell:gap-1.5",
          className,
        )}
      />
    </FieldContext.Provider>
  );
}

export function FieldLabel(props: LabelProps) {
  const field = useContext(FieldContext);
  return <Label htmlFor={field?.controlId ?? field?.id} {...props} />;
}

// 仅关联实际挂载的提示，支持嵌套布局和条件渲染的错误。
function useMessageId(kind: "description" | "error", explicit?: string) {
  const field = useContext(FieldContext);
  const id = explicit ?? (field ? field.id + "-" + kind : undefined);
  const register = kind === "error" ? field?.setError : field?.setDescription;
  useLayoutEffect(() => {
    register?.(id);
    return () => register?.();
  }, [register, id]);
  return id;
}
export function FieldDescription({
  className,
  id,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      {...props}
      id={useMessageId("description", id)}
      className={cn("sw-box swell:text-xs swell:text-sw-muted", className)}
    />
  );
}
export function FieldError({ className, id, ...props }: ComponentProps<"p">) {
  return (
    <p
      role="alert"
      {...props}
      id={useMessageId("error", id)}
      className={cn(
        "sw-box swell:text-xs swell:text-[var(--sw-danger-text)]",
        className,
      )}
    />
  );
}
