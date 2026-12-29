"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { registerUser } from "../services/register.service";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/register.schema";

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverMessage, setServerMessage] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerMessage("");
    setServerError("");

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key !== "confirmPassword" && value) {
        formData.append(key, String(value));
      }
    });

    try {
      const response = await registerUser(formData);
      setServerMessage(response.message);
      reset();
      router.replace("/auth/login");
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant l'inscription.",
      );
    }
  }

  const fieldError = (name: keyof RegisterFormValues) =>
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
            Bienvenue
            <br />
            <span>chez GigiBeauty</span>
          </h1>
          <p>
            Votre salon, vos inspirations et vos rendez-vous réunis dans
            une communauté beauté dédiée à votre élégance.
          </p>

          <blockquote>
            <p>Coiffure sur mesure</p>
            <footer>Beauté • Inspiration • Confiance</footer>
          </blockquote>
        </section>

        <section className="register-card">
          <div className="register-card-heading">
            <span>Bienvenue</span>
            <h2>Créer mon compte</h2>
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
            <div className="register-grid">
              <div className="register-field">
                <label htmlFor="nom">Nom</label>
                <div className="register-input-wrap">
                  <UserRound size={18} />
                  <input
                    id="nom"
                    type="text"
                    placeholder="Ex. Martin"
                    autoComplete="family-name"
                    {...register("nom")}
                  />
                </div>
                {fieldError("nom")}
              </div>

              <div className="register-field">
                <label htmlFor="prenom">Prénom</label>
                <div className="register-input-wrap">
                  <UserRound size={18} />
                  <input
                    id="prenom"
                    type="text"
                    placeholder="Ex. Marie"
                    autoComplete="given-name"
                    {...register("prenom")}
                  />
                </div>
                {fieldError("prenom")}
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="email">Email</label>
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

            <div className="register-grid">
              <div className="register-field">
                <label htmlFor="password">Mot de passe</label>
                <div className="register-input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="8 caractères minimum"
                    autoComplete="new-password"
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

              <div className="register-field">
                <label htmlFor="confirmPassword">Confirmation</label>
                <div className="register-input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Retapez le mot de passe"
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                  />
                </div>
                {fieldError("confirmPassword")}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="register-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Création..." : "Créer mon compte"}
            </Button>

            <p className="register-login">
              Vous avez déjà un compte ?{" "}
              <Link href="/auth/login">Se connecter</Link>
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
