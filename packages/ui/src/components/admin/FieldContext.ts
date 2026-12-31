import {
  createContext,
  useContext,
  useLayoutEffect,
  type AriaAttributes,
} from "react";

export const FieldContext = createContext<{
  id: string;
  controlId?: string;
  description?: string;
  error?: string;
  invalid?: boolean;
  setControlId: (id?: string) => void;
  setDescription: (id?: string) => void;
  setError: (id?: string) => void;
} | null>(null);

export function useFieldControl(
  props: AriaAttributes & { id?: string },
  error?: boolean,
) {
  const field = useContext(FieldContext);
  const register = field?.setControlId;
  useLayoutEffect(() => {
    if (!props.id || !register) return;
    register(props.id);
    return () => register();
  }, [props.id, register]);
  // 保留 error 的优先级，边框和读屏状态都使用最终传给控件的值。
  const ariaInvalid =
    error ||
    (props["aria-invalid"] ??
      field?.invalid ??
      (field ? Boolean(field.error) : undefined));
  return {
    invalid: Boolean(ariaInvalid && ariaInvalid !== "false"),
    controlProps: {
      id: props.id ?? field?.id,
      "aria-describedby": field
        ? [props["aria-describedby"], field.description, field.error]
            .filter(Boolean)
            .join(" ") || undefined
        : props["aria-describedby"],
      "aria-invalid": ariaInvalid,
    },
  };
}

export const fieldWrapperBorder = {
  invalid:
    "swell:border-sw-danger swell:focus-within:outline-solid swell:focus-within:outline-2 swell:focus-within:outline-offset-2 swell:focus-within:outline-sw-accent",
  normal: "swell:border-sw-line swell:focus-within:border-sw-accent",
};
