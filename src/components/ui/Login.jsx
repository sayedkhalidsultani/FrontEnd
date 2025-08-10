// src/components/Auth/Login.jsx
import React from "react";
import DynamicForm from "../shared/DynamicForm";
import { useLoginMutation } from "../../hooks/Auth/useLoginMutation";
import { buildYupSchema } from "../../utils/buildYupSchema"; // 🔹 reuse the dynamic schema builder

// 🔹 Fields drive both UI and validation (no manual Yup!)
const fields = [
  {
    name: "username",
    label: "Username",
    type: "text",
    required: true,
    placeholder: "Enter your username",
    className: "border border-gray-400 rounded p-2 text-blue-900",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    required: true,
    placeholder: "Enter your password",
    className: "border border-gray-400 rounded p-2 text-blue-900",
  },
];

// 🔹 Build schema from fields
const schema = buildYupSchema(fields);

const Login = () => {
  const login = useLoginMutation(); // handles toast + redirect + store on success

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-6 rounded shadow-lg bg-white border">
        <h2 className="text-2xl font-bold text-center text-blue-800 mb-6">
          Login
        </h2>

        <DynamicForm
          fields={fields}
          validationSchema={schema}
          onSubmit={(data) => login.mutate(data)} // { username, password }
          isSubmitting={login.isPending}
          submitButtonText={login.isPending ? "Logging in..." : "Log in"}
        />
      </div>
    </div>
  );
};

export default Login;
