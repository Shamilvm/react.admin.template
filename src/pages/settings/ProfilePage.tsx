import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, KeyRound, Save, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PasswordInput } from "@/components/ui/password-input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { FormField } from "@/components/ui/form-field";
import { FormSection } from "@/components/ui/form-section";
import { useToast } from "@/components/ui/toast";
import { useAuthStore } from "@/store/auth.store";
import { useT, type TFunction } from "@/i18n";
import { sleep } from "@/lib/utils";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const BIO_MAX = 200;

const createProfileSchema = (t: TFunction) =>
  z.object({
    name: z.string().trim().min(2, t("settings.profile.validation.nameMin")),
    email: z.string().trim().email(t("settings.profile.validation.emailInvalid")),
    title: z.string().trim().optional(),
    bio: z.string().max(BIO_MAX, t("settings.profile.validation.bioMax", { max: BIO_MAX })).optional(),
    phone: z.string().trim().regex(/^[+\d\s()-]*$/, t("settings.profile.validation.phoneInvalid")).optional(),
    location: z.string().trim().optional(),
  });

const createPasswordSchema = (t: TFunction) =>
  z
    .object({
      currentPassword: z.string().min(1, t("settings.profile.validation.currentPasswordRequired")),
      newPassword: z
        .string()
        .min(8, t("settings.profile.validation.passwordMin"))
        .regex(/[A-Z]/, t("settings.profile.validation.passwordUppercase"))
        .regex(/\d/, t("settings.profile.validation.passwordNumber")),
      confirmPassword: z.string(),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
      path: ["confirmPassword"],
      message: t("settings.profile.validation.passwordMismatch"),
    })
    .refine((v) => v.newPassword !== v.currentPassword, {
      path: ["newPassword"],
      message: t("settings.profile.validation.passwordSame"),
    });

type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;
type PasswordFormValues = z.infer<ReturnType<typeof createPasswordSchema>>;

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { toast } = useToast();
  const t = useT();
  const fileRef = React.useRef<HTMLInputElement>(null);

  const profileSchema = React.useMemo(() => createProfileSchema(t), [t]);
  const passwordSchema = React.useMemo(() => createPasswordSchema(t), [t]);

  const profileDefaults = React.useMemo<ProfileFormValues>(
    () => ({
      name: user?.name ?? "",
      email: user?.email ?? "",
      title: user?.title ?? "Senior Lead Architect",
      bio: user?.bio ?? "Building delightful, high-performance web applications and design systems.",
      phone: user?.phone ?? "+1 (555) 234-5678",
      location: user?.location ?? "San Francisco, CA",
    }),
    [user],
  );

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profileDefaults,
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const bioLength = profileForm.watch("bio")?.length ?? 0;
  const { errors, isSubmitting, isDirty } = profileForm.formState;
  const pwErrors = passwordForm.formState.errors;

  const onSubmitProfile = async (values: ProfileFormValues) => {
    await sleep(400);
    updateUser(values);
    profileForm.reset(values);
    toast({
      title: t("settings.profile.toast.savedTitle"),
      description: t("settings.profile.toast.savedBody"),
      tone: "success",
    });
  };

  const onSubmitPassword = async () => {
    await sleep(600);
    passwordForm.reset();
    toast({
      title: t("settings.profile.toast.passwordTitle"),
      description: t("settings.profile.toast.passwordBody"),
      tone: "success",
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: t("settings.profile.toast.unsupportedTitle"),
        description: t("settings.profile.toast.unsupportedBody"),
        tone: "error",
      });
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast({
        title: t("settings.profile.toast.tooLargeTitle"),
        description: t("settings.profile.toast.tooLargeBody"),
        tone: "error",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateUser({ avatarUrl: String(reader.result) });
      toast({ title: t("settings.profile.toast.avatarUpdated"), tone: "success" });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("settings.profile.title")} description={t("settings.profile.description")} />

      <form onSubmit={profileForm.handleSubmit(onSubmitProfile)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("settings.profile.personalProfile")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-4 min-[400px]:flex-row min-[400px]:items-center">
              <div className="relative self-start">
                <Avatar name={user?.name || t("settings.profile.fallbackName")} src={user?.avatarUrl} size="xl" />
                <button
                  type="button"
                  className="absolute -bottom-0.5 -end-0.5 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-background hover:opacity-90"
                  onClick={() => fileRef.current?.click()}
                  aria-label={t("settings.profile.uploadAvatar")}
                >
                  <Camera className="size-3.5" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{t("settings.profile.avatarHint")}</p>
              </div>
              {user?.avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="self-start text-destructive min-[400px]:self-center"
                  onClick={() => updateUser({ avatarUrl: undefined })}
                >
                  <Trash2 className="size-3.5" />
                  {t("common.actions.remove")}
                </Button>
              )}
            </div>

            <FormSection
              title={t("settings.profile.identity.title")}
              description={t("settings.profile.identity.description")}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label={t("settings.profile.fields.name")} htmlFor="profile-name" required error={errors.name?.message}>
                  <Input id="profile-name" autoComplete="name" invalid={!!errors.name} {...profileForm.register("name")} />
                </FormField>

                <FormField label={t("settings.profile.fields.email")} htmlFor="profile-email" required error={errors.email?.message}>
                  <Input id="profile-email" type="email" autoComplete="email" invalid={!!errors.email} {...profileForm.register("email")} />
                </FormField>

                <FormField label={t("settings.profile.fields.title")} htmlFor="profile-title" error={errors.title?.message}>
                  <Input id="profile-title" autoComplete="organization-title" {...profileForm.register("title")} />
                </FormField>

                <FormField label={t("settings.profile.fields.phone")} htmlFor="profile-phone" error={errors.phone?.message}>
                  <Input id="profile-phone" type="tel" inputMode="tel" autoComplete="tel" invalid={!!errors.phone} {...profileForm.register("phone")} />
                </FormField>

                <FormField label={t("settings.profile.fields.location")} htmlFor="profile-location" className="sm:col-span-2">
                  <Input id="profile-location" {...profileForm.register("location")} />
                </FormField>
              </div>

              <FormField
                label={t("settings.profile.fields.bio")}
                htmlFor="profile-bio"
                error={errors.bio?.message}
                hint={t("settings.profile.bioHint", { count: bioLength, max: BIO_MAX })}
              >
                <Textarea id="profile-bio" rows={3} invalid={!!errors.bio} {...profileForm.register("bio")} />
              </FormField>
            </FormSection>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" disabled={!isDirty} onClick={() => profileForm.reset(profileDefaults)}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            {!isSubmitting && <Save className="size-4" />}
            {t("common.actions.saveChanges")}
          </Button>
        </div>
      </form>

      <form onSubmit={passwordForm.handleSubmit(onSubmitPassword)} noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("settings.profile.password.title")}</CardTitle>
            <p className="text-xs text-muted-foreground">{t("settings.profile.password.description")}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField label={t("settings.profile.password.current")} htmlFor="pw-current" error={pwErrors.currentPassword?.message}>
                <PasswordInput id="pw-current" autoComplete="current-password" {...passwordForm.register("currentPassword")} />
              </FormField>
              <FormField label={t("settings.profile.password.new")} htmlFor="pw-new" error={pwErrors.newPassword?.message}>
                <PasswordInput id="pw-new" autoComplete="new-password" {...passwordForm.register("newPassword")} />
              </FormField>
              <FormField label={t("settings.profile.password.confirm")} htmlFor="pw-confirm" error={pwErrors.confirmPassword?.message}>
                <PasswordInput id="pw-confirm" autoComplete="new-password" {...passwordForm.register("confirmPassword")} />
              </FormField>
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="outline" loading={passwordForm.formState.isSubmitting} className="w-full sm:w-auto">
                {!passwordForm.formState.isSubmitting && <KeyRound className="size-4" />}
                {t("settings.profile.password.submit")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
