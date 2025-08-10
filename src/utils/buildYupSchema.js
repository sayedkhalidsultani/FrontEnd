// src/utils/buildYupSchema.js
import * as yup from "yup";

const numberCaster = () =>
  yup
    .number()
    .transform((val, orig) =>
      orig === "" || orig === null || orig === undefined ? NaN : Number(orig)
    )
    .typeError("Invalid value");

function ruleForField(f) {
  const label = f.label || f.name;
  const requiredMsg = f.requiredMessage || `${label} is required`;

  if (f.yup) return f.yup; // full override hook

  const withRequired = (schema) =>
    f.required ? schema.required(requiredMsg) : schema;
  const valueType =
    f.valueType || (f.type === "multiselect" ? "number" : "string");

  switch (f.type) {
    case "text": {
      let s = yup.string();
      if (f.kind === "email") s = s.email(`Enter a valid email`);
      if (f.min)
        s = s.min(f.min, `${label} must be at least ${f.min} characters`);
      if (f.max)
        s = s.max(f.max, `${label} must be at most ${f.max} characters`);
      if (f.matches)
        s = s.matches(f.matches.regex, f.matches.message || "Invalid format");
      return withRequired(s);
    }

    case "password": {
      let s = yup.string();
      if (f.min)
        s = s.min(f.min, `${label} must be at least ${f.min} characters`);
      if (f.max)
        s = s.max(f.max, `${label} must be at most ${f.max} characters`);
      return withRequired(s);
    }

    case "date": {
      return withRequired(yup.date());
    }

    case "dropdown": {
      const base =
        valueType === "number" ? numberCaster() : yup.string().trim();
      return withRequired(base);
    }

    case "multiselect": {
      const item =
        valueType === "number" ? numberCaster() : yup.string().trim();
      let s = yup.array().of(item);
      const minSel = f.min ?? (f.required ? 1 : undefined);
      if (typeof minSel === "number") {
        s = s.min(
          minSel,
          f.minMessage || `Pick at least ${minSel} ${label.toLowerCase()}`
        );
      }
      return withRequired(s);
    }

    default:
      return withRequired(yup.string());
  }
}

export function buildYupSchema(fields) {
  const shape = {};
  fields.forEach((f) => {
    shape[f.name] = ruleForField(f);
  });
  return yup.object(shape);
}
