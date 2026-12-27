import { z } from "zod";

export const passwordSchema = z
  .object({
    oldPassword: z
      .string()
      .min(1, "Votre mot de passe actuel est obligatoire."),
    newPassword: z
      .string()
      .min(8, "Le nouveau mot de passe doit contenir au moins 8 caractères."),
    confirmPassword: z
      .string()
      .min(1, "Veuillez confirmer le nouveau mot de passe."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export type PasswordFormValues = z.infer<typeof passwordSchema>;
