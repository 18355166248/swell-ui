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

export function useFieldControl(props: AriaAttributes & { id?: string }) {
  const field = useContext(FieldContext);
  const register = field?.setControlId;
  useLayoutEffect(() => {
    if (!props.id || !register) return;
    register(props.id);
    return () => register();
  }, [props.id, register]);
  if (!field) return {};
  return {
    id: props.id ?? field.id,
    "aria-describedby":
      [props["aria-describedby"], field.description, field.error]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid":
      props["aria-invalid"] ?? field.invalid ?? Boolean(field.error),
  };
}
