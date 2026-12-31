import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useContext,
  useState,
  useLayoutEffect,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn.js";
import { Input } from "../Input.js";
import { Textarea } from "../Textarea.js";
import { Select, SelectTrigger } from "../Select.js";
import { Combobox } from "./Combobox.js";
import { Label, type LabelProps } from "../Label.js";
import { FieldContext } from "./FieldContext.js";

export type FormProps = ComponentProps<"form">;
export function Form({ className, ...props }: FormProps) {
  return (
    <form {...props} className={cn("swell:grid swell:gap-4", className)} />
  );
}

// SSR 不执行布局副作用，先从声明的子元素读取关联信息。嵌套 Field 管理自己的控件。
function initialField(children: ReactNode, id: string) {
  const field: { controlId?: string; description?: string; error?: string } =
    {};
  function visit(nodes: ReactNode) {
    Children.forEach(nodes, (child) => {
      if (
        !isValidElement<{ id?: string; children?: ReactNode }>(child) ||
        child.type === Field
      )
        return;
      const { type, props } = child;
      if (type === FieldDescription)
        field.description = props.id ?? id + "-description";
      else if (type === FieldError) field.error = props.id ?? id + "-error";
      else if (
        type === Input ||
        type === Textarea ||
        type === SelectTrigger ||
        type === Combobox
      )
        field.controlId = props.id;
      else if (type === Select) {
        field.controlId = props.id;
        if (!("options" in props) || props.options === undefined)
          visit(props.children);
      } else if (
        type === Fragment ||
        type === FieldLabel ||
        type === "div" ||
        type === "span" ||
        type === "section" ||
        type === "fieldset"
      ) {
        // 自定义组件可能接收对象插槽或跳过 children，仅由实际挂载的控件和提示注册。
        visit(props.children);
      }
    });
  }
  visit(children);
  return field;
}

export type FieldProps = ComponentProps<"div"> & { invalid?: boolean };
export function Field({ id, invalid, className, ...props }: FieldProps) {
  const generated = useId();
  const [initial] = useState(() =>
    initialField(props.children, id ?? generated),
  );
  const [controlId, setControlId] = useState(initial.controlId);
  const [description, setDescription] = useState(initial.description);
  const [error, setError] = useState(initial.error);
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
