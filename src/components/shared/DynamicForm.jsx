// src/components/shared/DynamicForm.jsx
import React, {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
  useRef,
} from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Select from "react-select";
import { Get, Post } from "../../api/controllers/controller";

/* ───────── helpers ───────── */

const isSelectType = (t) => t === "dropdown" || t === "multiselect";

const computeDepends = (fields) => {
  const set = new Set();
  fields.forEach((f) => {
    if (isSelectType(f.type) && Array.isArray(f.dependsOn)) {
      f.dependsOn.forEach((k) => set.add(k));
    }
  });
  return Array.from(set);
};

// normalize option shapes
const valueOf = (o) => o?.value ?? o?.Value ?? o?.id ?? o?.Id;
const labelOf = (o) =>
  o?.label ?? o?.Label ?? o?.name ?? o?.Name ?? String(valueOf(o) ?? "");

// convert any shape to {value,label}
const toReactOptions = (arr) =>
  (arr || []).map((o) => ({ value: valueOf(o), label: labelOf(o) }));

// tolerant extraction: array | {data:[...]} | {data:{key:[...]}} | {key:[...]}
const extractOptions = (payload, field) => {
  if (!payload) return undefined;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  const key = field.dataKey || field.name;
  if (payload.data && Array.isArray(payload.data[key]))
    return payload.data[key];
  if (Array.isArray(payload[key])) return payload[key];
  return undefined;
};

const depsReady = (field, deps) =>
  !Array.isArray(field.dependsOn) ||
  field.dependsOn.every(
    (k) => deps[k] !== undefined && deps[k] !== null && deps[k] !== ""
  );

const buildDefaultValues = (fields) => {
  const dv = {};
  for (const f of fields) {
    switch (f.type) {
      case "text":
      case "password":
      case "date":
      case "dropdown":
        dv[f.name] = f.defaultValue ?? "";
        break;
      case "multiselect":
        dv[f.name] = Array.isArray(f.defaultValue) ? f.defaultValue : [];
        break;
      default:
        break;
    }
  }
  return dv;
};

const isOptionsRoute = (ep) =>
  typeof ep === "string" && /\/api\/select\/options/i.test(ep);

/* ───────── component ───────── */

const DynamicForm = forwardRef(
  (
    {
      fields = [],
      validationSchema, // or `schema`
      schema,
      onSubmit,
      isSubmitting = false,
      submitButtonText = "Submit",
      formClassName = "space-y-4 w-full max-w-md",
      resetOnSuccess = false,
      validationMode = "all",
      reactSelectProps = {}, // optional: pass common props to react-select
    },
    ref
  ) => {
    const effectiveSchema = validationSchema || schema || null;
    const resolver = effectiveSchema ? yupResolver(effectiveSchema) : undefined;

    const {
      register,
      handleSubmit,
      control,
      setValue,
      reset,
      formState: { errors, isValid },
    } = useForm({
      resolver,
      mode: validationMode,
      reValidateMode: validationMode,
      defaultValues: useMemo(() => buildDefaultValues(fields), [fields]),
    });

    useImperativeHandle(ref, () => ({
      resetForm: () => reset(buildDefaultValues(fields)),
    }));

    const [options, setOptions] = useState({}); // { [fieldName]: [{value,label}] }
    const latestReq = useRef({});

    const submit = async (data) => {
      try {
        await onSubmit?.(data);
        if (resetOnSuccess) reset(buildDefaultValues(fields));
      } catch (e) {
        console.error("Form submit failed:", e);
      }
    };

    /* ---------- deps ---------- */
    const depKeys = useMemo(() => computeDepends(fields), [fields]);
    const depVals = useWatch({ control, name: depKeys });

    const depsObj = useMemo(
      () => Object.fromEntries(depKeys.map((k, i) => [k, depVals?.[i]])),
      [depKeys, depVals]
    );

    const depsHash = useMemo(() => JSON.stringify(depsObj), [depsObj]);
    const depsStable = useMemo(() => depsObj, [depsHash]);

    /* ---------- inline options ---------- */
    useEffect(() => {
      const map = {};
      fields.forEach((f) => {
        if (isSelectType(f.type) && Array.isArray(f.options)) {
          map[f.name] = toReactOptions(f.options);
        }
      });
      if (Object.keys(map).length) setOptions((p) => ({ ...p, ...map }));
    }, [fields]);

    /* ---------- remote options (Dropdown + ParentIds) ---------- */
    useEffect(() => {
      let cancelled = false;

      (async () => {
        const next = {};

        for (const f of fields) {
          if (!isSelectType(f.type)) continue;

          // resolve endpoint
          let ep = f.optionsEndpoint;
          if (typeof ep === "function") ep = ep(depsStable);
          if (!ep) continue;

          const hasDeps = Array.isArray(f.dependsOn) && f.dependsOn.length > 0;

          // wait for parent(s) to have values
          if (!depsReady(f, depsStable)) {
            setValue(f.name, f.type === "multiselect" ? [] : "");
            continue;
          }

          // decide method/body
          let finalEndpoint = ep;
          let method = (f.optionsMethod || "GET").toUpperCase();
          let body =
            typeof f.optionsBody === "function"
              ? f.optionsBody(depsStable)
              : f.optionsBody || {};

          if (isOptionsRoute(ep)) {
            method = "POST";
            const parentKey = hasDeps ? f.dependsOn[0] : null;
            const parentVal = parentKey ? depsStable[parentKey] : null;

            const parentIds =
              parentVal == null || parentVal === ""
                ? null
                : Array.isArray(parentVal)
                ? parentVal
                : [parentVal];

            body = {
              Dropdown: f.name,
              ...(parentIds ? { ParentIds: parentIds } : {}),
              ...body,
            };
          }

          const reqId = (latestReq.current[f.name] ?? 0) + 1;
          latestReq.current[f.name] = reqId;

          try {
            const resp =
              method === "POST"
                ? await Post(finalEndpoint, body)
                : await Get(finalEndpoint, {});

            const payload = resp?.data ?? resp;
            const raw = extractOptions(payload, f);
            const arr = toReactOptions(raw);
            const isLatest = latestReq.current[f.name] === reqId;

            if (!cancelled && isLatest && Array.isArray(arr)) {
              next[f.name] = arr;
              if (hasDeps) setValue(f.name, f.type === "multiselect" ? [] : "");
            }
          } catch (err) {
            const status = err?.response?.status;
            const bodyDump = err?.response?.data;
            console.error(
              `Failed loading options for "${f.name}" (${method} ${finalEndpoint})`,
              { status, body: bodyDump, err }
            );
          }
        }

        if (!cancelled && Object.keys(next).length) {
          setOptions((prev) => ({ ...prev, ...next }));
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [fields, depsHash]);

    const disabled = !isValid || isSubmitting;

    /* ---------- render ---------- */
    return (
      <form
        onSubmit={handleSubmit(submit)}
        className={formClassName}
        autoComplete="off"
      >
        {fields.map((f) => {
          const fieldOptions = options[f.name] || [];

          return (
            <div key={f.name} className={f.wrapperClassName || "flex flex-col"}>
              {f.label && <label className="mb-1 font-medium">{f.label}</label>}

              {/* text / password */}
              {["text", "password"].includes(f.type) && (
                <>
                  {f.type === "password" && (
                    <input
                      type="password"
                      name="fake-pw"
                      autoComplete="new-password"
                      hidden
                    />
                  )}
                  <input
                    type={f.type}
                    placeholder={f.placeholder || ""}
                    autoComplete={
                      f.type === "password" ? "new-password" : "off"
                    }
                    {...register(f.name)}
                    className="border p-2 rounded"
                  />
                </>
              )}

              {/* date */}
              {f.type === "date" && (
                <input
                  type="date"
                  {...register(f.name)}
                  className="border p-2 rounded"
                />
              )}

              {/* dropdown (single) using react-select */}
              {f.type === "dropdown" && (
                <Controller
                  name={f.name}
                  control={control}
                  render={({ field }) => {
                    // store raw value in RHF; react-select expects an option object as value
                    const selected =
                      fieldOptions.find((o) => o.value === field.value) || null;
                    return (
                      <Select
                        {...reactSelectProps}
                        options={fieldOptions}
                        value={selected}
                        onChange={(opt) => field.onChange(opt ? opt.value : "")}
                        isClearable
                        isDisabled={f.disabled}
                        placeholder={f.placeholder || "Select..."}
                      />
                    );
                  }}
                />
              )}

              {/* multiselect using react-select */}
              {f.type === "multiselect" && (
                <Controller
                  name={f.name}
                  control={control}
                  render={({ field }) => {
                    // store raw array of values in RHF; react-select expects array of options
                    const selected = (
                      Array.isArray(field.value) ? field.value : []
                    )
                      .map((v) => fieldOptions.find((o) => o.value === v))
                      .filter(Boolean);
                    return (
                      <Select
                        {...reactSelectProps}
                        options={fieldOptions}
                        value={selected}
                        onChange={(opts) =>
                          field.onChange((opts || []).map((o) => o.value))
                        }
                        isMulti
                        isClearable
                        isDisabled={f.disabled}
                        closeMenuOnSelect={false}
                        placeholder={f.placeholder || "Select..."}
                      />
                    );
                  }}
                />
              )}

              {/* validation error */}
              {errors[f.name] && (
                <p className="text-red-500 text-sm mt-1">
                  {errors[f.name]?.message}
                </p>
              )}
            </div>
          );
        })}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={disabled}
            className={`px-4 py-2 rounded text-white transition ${
              disabled
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {submitButtonText}
          </button>
        </div>
      </form>
    );
  }
);

export default DynamicForm;
