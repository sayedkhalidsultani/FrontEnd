// src/components/admin/RegisterUser.jsx
import React, { useRef, useEffect } from "react";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/Shared/Store";
import {
  useAppMutation,
  plugins as m,
} from "../../hooks/Shared/useAppMutation";
import { Post } from "../../api/controllers/controller"; // ✅ use your controllers.js helpers
import DynamicForm from "../shared/DynamicForm";
import { buildYupSchema } from "../../utils/buildYupSchema";

// ───────────────────── Fields config ─────────────────────
const fields = [
  { name: "Username", label: "Username", type: "text", required: true },
  { name: "Password", label: "Password", type: "password", required: true },
  {
    name: "Role",
    label: "Role",
    type: "dropdown",
    required: true,
    valueType: "string",
    options: [
      { value: "Admin", label: "Admin" },
      { value: "Manager", label: "Manager" },
      { value: "Viewer", label: "Viewer" },
    ],
    placeholder: "Select a role",
  },
  {
    name: "Departments",
    label: "Departments",
    type: "multiselect",
    required: true,
    valueType: "number",
    min: 1,
    optionsEndpoint: "/api/select/options",
    placeholder: "Choose departments",
  },
  {
    name: "SubDepartments",
    label: "Sub Departments",
    type: "multiselect",
    required: true,
    valueType: "number",
    dependsOn: ["Departments"],
    optionsEndpoint: "/api/select/options",
    placeholder: "Choose sub-departments",
  },
];

// Build Yup schema
const schema = buildYupSchema(fields);

const RegisterUser = () => {
  const formRef = useRef(null);
  const location = useLocation();
  const clearErr = useAuthStore((s) => s.clearError);

  useEffect(() => {
    formRef.current?.resetForm();
  }, []);

  // 👉 Post to /api/users using controllers.js Post helper
  const createUser = async (payload) => {
    // Ensure arrays are numbers (defensive)
    const body = {
      Username: payload.Username,
      Password: payload.Password,
      Role: payload.Role,
      Departments: Array.isArray(payload.Departments)
        ? payload.Departments.map(Number)
        : [],
      SubDepartments: Array.isArray(payload.SubDepartments)
        ? payload.SubDepartments.map(Number)
        : [],
    };

    // The axios instance interceptor will throw on {success:false}
    const data = await Post("/api/users", body);
    return data; // { success, data, message } (your ApiResponse shape)
  };

  const mutation = useAppMutation("RegisterUser", createUser, {
    plugins: [
      m.store({
        onMutate: clearErr,
        onSuccess: ({ data }) =>
          toast.success(data?.message || "User registered"),
        onError: ({ error }) =>
          toast.error(
            error?.response?.data?.message ||
              error?.message ||
              "Error registering user"
          ),
      }),
    ],
  });

  return (
    <div className="flex items-start min-h-full">
      <div className="w-full max-w-md p-6 rounded shadow-lg bg-white border">
        <h2 className="text-2xl font-bold text-center text-blue-800 mb-6">
          Register New User
        </h2>

        <DynamicForm
          key={location.key}
          ref={formRef}
          fields={fields}
          validationSchema={schema}
          onSubmit={(data) => mutation.mutate(data)}
          resetOnSuccess
          submitButtonText={mutation.isPending ? "Saving…" : "Save"}
          isSubmitting={mutation.isPending}
        />
      </div>
    </div>
  );
};

export default RegisterUser;
