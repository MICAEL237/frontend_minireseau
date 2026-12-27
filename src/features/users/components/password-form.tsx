"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  passwordSchema,
  type PasswordFormValues,
} from "../schemas/password.schema";
import { updatePassword } from "../services/users.service";

export function PasswordForm() {
  const [serverMessage, setServerMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: PasswordFormValues) {
    setServerMessage("");
    setServerError("");

    try {
      const response = await updatePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      setServerMessage(response.message ?? "Mot de passe modifié.");
      reset();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Impossible de modifier le mot de passe.",
      );
    }
  }

  return (
    <form
      className="dashboard-password-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      autoComplete="off"
    >
      {(["oldPassword", "newPassword", "confirmPassword"] as const).map((name) => (
        <div className="register-field" key={name}>
          <label htmlFor={name}>
            {name === "oldPassword"
              ? "Mot de passe actuel"
              : name === "newPassword"
                ? "Nouveau mot de passe"
                : "Confirmer le nouveau mot de passe"}
          </label>
          <div className="register-input-wrap">
            <LockKeyhole size={18} />
            <input
              id={name}
              type="password"
              autoComplete={name === "oldPassword" ? "current-password" : "new-password"}
              placeholder={
                name === "oldPassword"
                  ? "Saisissez votre mot de passe actuel"
                  : name === "newPassword"
                    ? "Minimum 8 caractères"
                    : "Retapez le nouveau mot de passe"
              }
              {...register(name)}
            />
          </div>
          {errors[name]?.message && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors[name]?.message}
            </p>
          )}
        </div>
      ))}

      {serverMessage && (
        <div className="register-alert register-alert-success">
          {serverMessage}
        </div>
      )}
      {serverError && (
        <div className="register-alert register-alert-error">
          {serverError}
        </div>
      )}

      <Button type="submit" className="register-submit" disabled={isSubmitting}>
        {isSubmitting ? "Modification..." : "Modifier le mot de passe"}
      </Button>
    </form>
  );
}
