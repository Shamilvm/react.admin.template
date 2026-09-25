import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { FormSection } from "@/components/ui/form-section";
import { PageSpinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { useCreateUser, useUpdateUser, useUser } from "@/hooks/use-users";
import { t as translate, useT } from "@/i18n";
import { DEPARTMENTS, ROLES, STATUSES, departmentLabel, roleLabel, statusLabel } from "./labels";

const buildUserSchema = () =>
  z.object({
    name: z.string().trim().min(2, translate("users.form.validation.nameMin")),
    email: z.string().trim().email(translate("users.form.validation.emailInvalid")),
    role: z.enum(["admin", "manager", "viewer", "editor"]),
    status: z.enum(["active", "inactive", "pending"]),
    department: z.string().min(1, translate("users.form.validation.departmentRequired")),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d\s()-]*$/, translate("users.form.validation.phoneInvalid"))
      .optional(),
    location: z.string().trim().optional(),
  });

type UserFormValues = z.infer<ReturnType<typeof buildUserSchema>>;

const EMPTY_VALUES: UserFormValues = {
  name: "",
  email: "",
  role: "viewer",
  status: "active",
  department: "Engineering",
  phone: "",
  location: "",
};

export default function UserFormPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const { data: existing, isLoading } = useUser(id ?? "");

  const userSchema = React.useMemo(buildUserSchema, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: EMPTY_VALUES,
  });

  React.useEffect(() => {
    if (!existing) return;
    reset({
      name: existing.name,
      email: existing.email,
      role: existing.role,
      status: existing.status,
      department: existing.department,
      phone: existing.phone ?? "",
      location: existing.location ?? "",
    });
  }, [existing, reset]);

  const backTo = isEdit ? `/users/${id}` : "/users";
  const pending = createUserMutation.isPending || updateUserMutation.isPending;

  const onSubmit = async (values: UserFormValues) => {
    try {
      if (isEdit && id) {
        await updateUserMutation.mutateAsync({ id, data: values });
        toast({
          title: t("users.toast.updatedTitle"),
          description: t("users.toast.updatedDescription", { name: values.name }),
          tone: "success",
        });
        navigate(`/users/${id}`);
      } else {
        const user = await createUserMutation.mutateAsync(values);
        toast({
          title: t("users.toast.createdTitle"),
          description: t("users.toast.createdDescription", { name: values.name }),
          tone: "success",
        });
        navigate(`/users/${user.id}`);
      }
    } catch {
      toast({
        title: t("common.toast.error"),
        description: t(isEdit ? "users.toast.updateFailed" : "users.toast.createFailed"),
        tone: "error",
      });
    }
  };

  if (isEdit && isLoading) return <PageSpinner />;

  if (isEdit && !existing) {
    return (
      <Card>
        <EmptyState
          title={t("users.form.notFoundTitle")}
          description={t("users.form.notFoundDescription")}
          action={
            <Button variant="outline" size="sm" onClick={() => navigate("/users")}>
              <ArrowLeft className="size-4" /> {t("users.backToUsers")}
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate(backTo)}>
        <ArrowLeft className="size-4" />
        {isEdit ? t("users.form.backToProfile") : t("users.backToUsers")}
      </Button>

      <PageHeader
        title={
          isEdit
            ? existing
              ? t("users.form.editTitle", { name: existing.name })
              : t("users.form.editFallbackTitle")
            : t("users.form.createTitle")
        }
        description={isEdit ? t("users.form.editDescription") : t("users.form.createDescription")}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("users.form.detailsTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <FormSection title={t("users.form.basicSection")} description={t("users.form.basicSectionDescription")}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label={t("users.form.fullName")} htmlFor="user-name" required error={errors.name?.message}>
                  <Input
                    id="user-name"
                    placeholder={t("users.form.fullNamePlaceholder")}
                    autoComplete="name"
                    invalid={!!errors.name}
                    {...register("name")}
                  />
                </FormField>

                <FormField label={t("users.form.email")} htmlFor="user-email" required error={errors.email?.message}>
                  <Input
                    id="user-email"
                    type="email"
                    placeholder={t("users.form.emailPlaceholder")}
                    autoComplete="email"
                    invalid={!!errors.email}
                    {...register("email")}
                  />
                </FormField>

                <FormField label={t("users.form.phone")} htmlFor="user-phone" error={errors.phone?.message}>
                  <Input
                    id="user-phone"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    placeholder={t("users.form.phonePlaceholder")}
                    autoComplete="tel"
                    invalid={!!errors.phone}
                    {...register("phone")}
                  />
                </FormField>

                <FormField label={t("users.form.location")} htmlFor="user-location" error={errors.location?.message}>
                  <Input
                    id="user-location"
                    placeholder={t("users.form.locationPlaceholder")}
                    {...register("location")}
                  />
                </FormField>
              </div>
            </FormSection>

            <FormSection title={t("users.form.roleSection")} description={t("users.form.roleSectionDescription")}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <FormField
                  label={t("users.form.department")}
                  htmlFor="user-department"
                  required
                  error={errors.department?.message}
                >
                  <Select
                    id="user-department"
                    options={DEPARTMENTS.map((d) => ({ label: departmentLabel(d), value: d }))}
                    {...register("department")}
                  />
                </FormField>

                <FormField label={t("users.form.role")} htmlFor="user-role" required error={errors.role?.message}>
                  <Select
                    id="user-role"
                    options={ROLES.map((r) => ({ label: roleLabel(r), value: r }))}
                    {...register("role")}
                  />
                </FormField>

                <FormField label={t("users.form.status")} htmlFor="user-status" required error={errors.status?.message}>
                  <Select
                    id="user-status"
                    options={STATUSES.map((s) => ({ label: statusLabel(s), value: s }))}
                    {...register("status")}
                  />
                </FormField>
              </div>
            </FormSection>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(backTo)}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" loading={isSubmitting || pending} disabled={isEdit && !isDirty}>
            {!pending && (isEdit ? <Save className="size-4" /> : <UserPlus className="size-4" />)}
            {isEdit
              ? pending ? t("users.form.saving") : t("common.actions.saveChanges")
              : pending ? t("users.form.creating") : t("users.form.createUser")}
          </Button>
        </div>
      </form>
    </div>
  );
}
