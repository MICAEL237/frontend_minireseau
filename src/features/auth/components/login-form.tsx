"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  loginSchema,
  type LoginFormValues,
} from "../schemas/login.schema";
import { loginUser } from "../services/login.service";
import { getCurrentUser } from "@/features/users/services/users.service";
import { useUserStore } from "@/stores/user.store";

export function LoginForm() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);
  const [showPassword, setShowPassword] = useState(false);
  const [serverMessage, setServerMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerMessage("");
    setServerError("");

    try {
      const response = await loginUser(values);
      setServerMessage(response.message ?? "Connexion réussie.");
      reset();
      const profile = await getCurrentUser();
      const user =
        profile.user ??
        profile.data ??
        (profile as unknown as { role?: string; prenom?: string; nom?: string });
      setUser(user);

      const role =
        response.role ??
        response.user?.role ??
        ("role" in user ? user.role : undefined);
      router.replace(role?.toLowerCase() === "admin" ? "/admin/dashboard" : "/users/dashboard");
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant la connexion.",
      );
    }
  }

  const fieldError = (name: keyof LoginFormValues) =>
    errors[name]?.message ? (
      <p className="mt-1 text-xs font-medium text-red-600">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <div className="register-shell">
      <div className="register-orb register-orb-one" />
      <div className="register-orb register-orb-two" />
      <div className="register-orb register-orb-three" />

      <main className="register-layout">
        <section className="register-intro">
          <Link href="/" className="register-back-home">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Retour au salon & au catalogue</span>
          </Link>
          <Image
            src="/logo-gigibeauty-rond.png"
            alt="GigiBeauty"
            width={210}
            height={210}
            priority
            className="register-brand-logo"
          />
          <h1>
            Ravie de
            <br />
            <span>vous revoir</span>
          </h1>
          <p>
            Retrouvez votre communauté GigiBeauty, vos inspirations
            et vos prochains rendez-vous en toute simplicité.
          </p>

          <blockquote>
            <p>Votre beauté, votre espace</p>
            <footer>Beauté • Inspiration • Confiance</footer>
          </blockquote>
        </section>

        <section className="register-card">
          <div className="register-card-heading">
            <span>Connexion</span>
            <h2>Bienvenue chez GigiBeauty</h2>
          </div>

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

          <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="on">
            <div className="register-field">
              <label htmlFor="email">Adresse email</label>
              <div className="register-input-wrap">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="Ex. marie@gmail.com"
                  autoComplete="email"
                  {...register("email")}
                />
              </div>
              {fieldError("email")}
            </div>

            <div className="register-field">
              <label htmlFor="password">Mot de passe</label>
              <div className="register-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Saisissez votre mot de passe"
                  autoComplete="current-password"
                  {...register("password")}
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldError("password")}
            </div>

            <Button
              type="submit"
              size="lg"
              className="register-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Connexion..." : "Se connecter"}
            </Button>

            <p className="register-login">
              Nouveau sur GigiBeauty ?{" "}
              <Link href="/auth/register">Créer un compte</Link>
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
