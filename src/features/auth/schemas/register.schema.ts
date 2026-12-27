import { z } from "zod";

export const registerSchema = z
  .object({
    nom: z
      .string()
      .trim()
      .min(1, "Le nom est obligatoire.")
      .max(100, "Le nom ne doit pas dépasser 100 caractères."),
    prenom: z
      .string()
      .trim()
      .max(255, "Le prénom ne doit pas dépasser 255 caractères.")
      .optional(),
    email: z
      .string()
      .trim()
      .email("Veuillez saisir une adresse email valide."),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
