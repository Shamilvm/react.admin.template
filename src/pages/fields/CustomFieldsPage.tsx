import * as React from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AtSign,
  Braces,
  Building2,
  CalendarClock,
  ImageIcon,
  KanbanSquare,
  LayoutGrid,
  List,
  ListChecks,
  Mail,
  Plus,
  Rocket,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  ToggleLeft,
  Trash2,
  Type,
  User,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import {
  AffixInput,
  CheckboxGroup,
  ColorPicker,
  Combobox,
  CopyInput,
  FileDropzone,
  ImageUpload,
  MultiSelect,
  NumberInput,
  OtpInput,
  PasswordStrength,
  PhoneInput,
  RadioCards,
  RadioGroup,
  RangeSlider,
  Rating,
  SegmentedControl,
  Slider,
  TagsInput,
  formatBytes,
  type ChoiceOption,
} from "@/components/fields";
import { useI18n, type TFunction } from "@/i18n";
import { formatCurrency, formatNumber } from "@/lib/utils";

// ─── Options ─────────────────────────────────────────────────────────

const COUNTRIES: [code: string, flag: string][] = [
  ["AE", "🇦🇪"],
  ["AU", "🇦🇺"],
  ["BR", "🇧🇷"],
  ["CA", "🇨🇦"],
  ["DE", "🇩🇪"],
  ["FR", "🇫🇷"],
  ["IN", "🇮🇳"],
  ["JP", "🇯🇵"],
  ["SA", "🇸🇦"],
  ["SG", "🇸🇬"],
  ["GB", "🇬🇧"],
  ["US", "🇺🇸"],
];

const SKILL_OPTIONS: ChoiceOption[] = [
  "React", "TypeScript", "Node.js", "GraphQL", "Tailwind CSS", "Figma", "PostgreSQL", "Docker", "AWS", "Python",
].map((s) => ({ value: s.toLowerCase(), label: s }));

function buildOptions(t: TFunction, intl: string) {
  const regionNames = new Intl.DisplayNames([intl], { type: "region" });
  const countries: ChoiceOption[] = COUNTRIES.map(([code, flag]) => ({
    value: code.toLowerCase(),
    label: regionNames.of(code) ?? code,
    icon: <span className="text-base leading-none">{flag}</span>,
  })).sort((a, b) => a.label.localeCompare(b.label, intl));

  return {
    countries,
    timezones: [
      { value: "UTC", label: t("fields.page.timezones.utc") },
      { value: "Asia/Dubai", label: t("fields.page.timezones.dubai") },
      { value: "Europe/London", label: t("fields.page.timezones.london") },
      { value: "America/New_York", label: t("fields.page.timezones.newYork") },
      { value: "Asia/Kolkata", label: t("fields.page.timezones.kolkata") },
      { value: "Asia/Tokyo", label: t("fields.page.timezones.tokyo") },
    ],
    plans: [
      {
        value: "starter",
        label: t("fields.page.plans.starter.label"),
        description: t("fields.page.plans.starter.description"),
        icon: <Zap />,
      },
      {
        value: "pro",
        label: t("fields.page.plans.pro.label"),
        description: t("fields.page.plans.pro.description"),
        icon: <Rocket />,
      },
      {
        value: "enterprise",
        label: t("fields.page.plans.enterprise.label"),
        description: t("fields.page.plans.enterprise.description"),
        icon: <Building2 />,
      },
    ] satisfies ChoiceOption[],
    contacts: [
      { value: "email", label: t("fields.page.contacts.email") },
      { value: "phone", label: t("fields.page.contacts.phone") },
      { value: "sms", label: t("fields.page.contacts.sms") },
    ] satisfies ChoiceOption[],
    interests: [
      {
        value: "product",
        label: t("fields.page.interestOptions.product.label"),
        description: t("fields.page.interestOptions.product.description"),
      },
      {
        value: "events",
        label: t("fields.page.interestOptions.events.label"),
        description: t("fields.page.interestOptions.events.description"),
      },
      {
        value: "research",
        label: t("fields.page.interestOptions.research.label"),
        description: t("fields.page.interestOptions.research.description"),
      },
      {
        value: "offers",
        label: t("fields.page.interestOptions.offers.label"),
        description: t("fields.page.interestOptions.offers.description"),
      },
    ] satisfies ChoiceOption[],
    views: [
      { value: "list", label: t("fields.page.views.list"), icon: <List /> },
      { value: "grid", label: t("fields.page.views.grid"), icon: <LayoutGrid /> },
      { value: "board", label: t("fields.page.views.board"), icon: <KanbanSquare /> },
    ] satisfies ChoiceOption[],
  };
}

// ─── Schema ──────────────────────────────────────────────────────────

function makeSchema(t: TFunction) {
  return z.object({
    fullName: z.string().trim().min(2, t("fields.page.validation.fullNameMin")),
    username: z
      .string()
      .trim()
      .regex(/^[a-z0-9_]{3,20}$/i, t("fields.page.validation.username")),
    email: z.string().trim().email(t("fields.page.validation.email")),
    password: z.string().min(8, t("fields.page.validation.passwordMin")),
    website: z
      .string()
      .trim()
      .regex(/^([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i, t("fields.page.validation.website"))
      .or(z.literal("")),
    phone: z.object({
      country: z.string(),
      number: z.string().refine((v) => v.replace(/\D/g, "").length >= 7, t("fields.page.validation.phone")),
    }),
    bio: z.string().max(280, t("fields.page.validation.bioMax")),

    quantity: z
      .number({
        required_error: t("fields.page.validation.quantityRequired"),
        invalid_type_error: t("fields.page.validation.quantityRequired"),
      })
      .int()
      .min(1, t("fields.page.validation.quantityMin"))
      .max(99, t("fields.page.validation.quantityMax")),
    price: z
      .number({ invalid_type_error: t("fields.page.validation.priceRequired") })
      .min(0, t("fields.page.validation.priceMin")),
    discount: z
      .number({ invalid_type_error: t("fields.page.validation.discountRequired") })
      .min(0)
      .max(100, t("fields.page.validation.discountMax")),
    volume: z.number(),
    budget: z.tuple([z.number(), z.number()]),
    rating: z.number().min(1, t("fields.page.validation.rating")),

    country: z.string().min(1, t("fields.page.validation.country")),
    timezone: z.string(),
    skills: z.array(z.string()).min(1, t("fields.page.validation.skills")),
    tags: z.array(z.string()).max(8, t("fields.page.validation.tagsMax")),

    plan: z.enum(["starter", "pro", "enterprise"]),
    contact: z.enum(["email", "phone", "sms"]),
    interests: z.array(z.string()),
    view: z.enum(["list", "grid", "board"]),
    notifications: z.boolean(),
    terms: z.boolean().refine((v) => v, t("fields.page.validation.terms")),

    birthDate: z.string().min(1, t("fields.page.validation.birthDate")),
    meetingTime: z.string(),
    launchAt: z.string(),
    month: z.string(),
    week: z.string(),
    dateRange: z
      .object({ from: z.string(), to: z.string() })
      .refine((r) => !r.from || !r.to || r.from <= r.to, {
        message: t("fields.page.validation.dateRange"),
        path: ["to"],
      }),

    avatar: z.string().nullable(),
    brandColor: z.string().regex(/^#[0-9a-f]{6}$/i, t("fields.page.validation.brandColor")),
    attachments: z.array(z.instanceof(File)).max(5),

    otp: z.string().length(6, t("fields.page.validation.otp")),
    attributes: z.array(
      z.object({
        key: z.string().trim().min(1, t("fields.page.validation.attributeKey")),
        value: z.string().trim(),
      }),
    ),
  });
}

type FormValues = z.infer<ReturnType<typeof makeSchema>>;

const DEFAULT_VALUES: FormValues = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  website: "",
  phone: { country: "AE", number: "" },
  bio: "",
  quantity: 1,
  price: 49.99,
  discount: 10,
  volume: 60,
  budget: [2000, 7500],
  rating: 0,
  country: "",
  timezone: "Asia/Dubai",
  skills: ["react", "typescript"],
  tags: ["admin", "dashboard"],
  plan: "pro",
  contact: "email",
  interests: ["product"],
  view: "grid",
  notifications: true,
  terms: false,
  birthDate: "",
  meetingTime: "09:30",
  launchAt: "",
  month: "",
  week: "",
  dateRange: { from: "", to: "" },
  avatar: null,
  brandColor: "#059669",
  attachments: [],
  otp: "",
  attributes: [{ key: "department", value: "Engineering" }],
};

const DEMO_API_KEY = "sk_live_51Nf8sK2eZvKYlo2C7x9QbT4mW3pLr8uVx";

// ─── Layout helpers ──────────────────────────────────────────────────

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 space-y-0 border-b pb-4 sm:pb-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
          {icon}
        </span>
        <div className="min-w-0 space-y-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2">{children}</CardContent>
    </Card>
  );
}

function previewReplacer(key: string, value: unknown) {
  if (value instanceof File) return { name: value.name, size: formatBytes(value.size), type: value.type };
  if (key === "password" && typeof value === "string") return "•".repeat(value.length);
  if (typeof value === "string" && value.startsWith("data:")) return `${value.slice(0, 30)}…`;
  return value;
}

// ─── Page ────────────────────────────────────────────────────────────

export default function CustomFieldsPage() {
  const { toast } = useToast();
  const { t, intl } = useI18n();
  const schema = React.useMemo(() => makeSchema(t), [t]);
  const options = React.useMemo(() => buildOptions(t, intl), [t, intl]);
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });
  const attributes = useFieldArray({ control, name: "attributes" });

  const values = watch();
  const errorCount = Object.keys(errors).length;

  const onSubmit = async (data: FormValues) => {
    await new Promise((r) => setTimeout(r, 600));
    toast({
      title: t("fields.page.toast.submittedTitle"),
      description: t("fields.page.toast.submittedDescription", { count: Object.keys(data).length }),
      tone: "success",
    });
  };

  const onInvalid = (errs: typeof errors) => {
    toast({
      title: t("fields.page.toast.invalidTitle"),
      description: t("fields.page.toast.invalidDescription", { count: Object.keys(errs).length }),
      tone: "error",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("fields.page.title")}
        description={t("fields.page.description")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => reset(DEFAULT_VALUES)} disabled={!isDirty}>
              <RotateCcw className="size-4" />
              {t("common.actions.reset")}
            </Button>
            <Button size="sm" type="submit" form="custom-fields-form" loading={isSubmitting}>
              {!isSubmitting && <Send className="size-4" />}
              {t("common.actions.submit")}
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <form
          id="custom-fields-form"
          noValidate
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="min-w-0 space-y-6"
        >
          {/* ── Text ─────────────────────────────────────────── */}
          <Section
            icon={<Type />}
            title={t("fields.page.sections.text.title")}
            description={t("fields.page.sections.text.description")}
          >
            <FormField label={t("fields.page.labels.fullName")} htmlFor="fullName" required error={errors.fullName?.message}>
              <Input
                id="fullName"
                startIcon={<User />}
                placeholder={t("fields.page.placeholders.fullName")}
                autoComplete="name"
                invalid={!!errors.fullName}
                {...register("fullName")}
              />
            </FormField>
            <FormField
              label={t("fields.page.labels.username")}
              htmlFor="username"
              required
              error={errors.username?.message}
              hint={t("fields.page.hints.username")}
            >
              <AffixInput
                id="username"
                dir="ltr"
                prefix={<AtSign className="size-3.5" />}
                placeholder="jane_cooper"
                autoComplete="username"
                invalid={!!errors.username}
                {...register("username")}
              />
            </FormField>
            <FormField label={t("fields.page.labels.email")} htmlFor="email" required error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                startIcon={<Mail />}
                placeholder="jane@company.com"
                autoComplete="email"
                invalid={!!errors.email}
                {...register("email")}
              />
            </FormField>
            <FormField label={t("fields.page.labels.password")} htmlFor="password" required error={errors.password?.message}>
              <div className="space-y-2">
                <PasswordInput
                  id="password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  invalid={!!errors.password}
                  {...register("password")}
                />
                <PasswordStrength password={values.password} />
              </div>
            </FormField>
            <FormField label={t("fields.page.labels.website")} htmlFor="website" error={errors.website?.message}>
              <AffixInput
                id="website"
                dir="ltr"
                prefix="https://"
                placeholder="example.com"
                inputMode="url"
                invalid={!!errors.website}
                {...register("website")}
              />
            </FormField>
            <FormField label={t("fields.page.labels.phone")} htmlFor="phone" required error={errors.phone?.number?.message}>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <PhoneInput id="phone" value={field.value} onChange={field.onChange} invalid={!!errors.phone} />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.bio")} htmlFor="bio" error={errors.bio?.message} className="sm:col-span-2">
              <Textarea
                id="bio"
                rows={3}
                placeholder={t("fields.page.placeholders.bio")}
                invalid={!!errors.bio}
                {...register("bio")}
              />
              <p className={`text-end text-[11px] tabular-nums ${values.bio.length > 280 ? "text-destructive" : "text-muted-foreground"}`}>
                {values.bio.length}/280
              </p>
            </FormField>
          </Section>

          {/* ── Numbers ──────────────────────────────────────── */}
          <Section
            icon={<SlidersHorizontal />}
            title={t("fields.page.sections.numbers.title")}
            description={t("fields.page.sections.numbers.description")}
          >
            <FormField
              label={t("fields.page.labels.quantity")}
              htmlFor="quantity"
              required
              error={errors.quantity?.message}
              hint={t("fields.page.hints.quantity")}
            >
              <Controller
                control={control}
                name="quantity"
                render={({ field }) => (
                  <NumberInput id="quantity" value={field.value} onChange={field.onChange} min={1} max={99} invalid={!!errors.quantity} />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.price")} htmlFor="price" required error={errors.price?.message}>
              <AffixInput
                id="price"
                type="number"
                step="0.01"
                inputMode="decimal"
                prefix="$"
                suffix="USD"
                invalid={!!errors.price}
                {...register("price", { valueAsNumber: true })}
              />
            </FormField>
            <FormField label={t("fields.page.labels.discount")} htmlFor="discount" error={errors.discount?.message}>
              <AffixInput
                id="discount"
                type="number"
                inputMode="numeric"
                suffix="%"
                invalid={!!errors.discount}
                {...register("discount", { valueAsNumber: true })}
              />
            </FormField>
            <FormField label={t("fields.page.labels.rating")} htmlFor="rating" required error={errors.rating?.message}>
              <Controller
                control={control}
                name="rating"
                render={({ field }) => <Rating id="rating" value={field.value} onChange={field.onChange} />}
              />
            </FormField>
            <FormField label={t("fields.page.labels.volume")} htmlFor="volume">
              <Controller
                control={control}
                name="volume"
                render={({ field }) => (
                  <Slider
                    id="volume"
                    value={field.value}
                    onChange={field.onChange}
                    format={(v) => formatNumber(v / 100, { style: "percent" })}
                    aria-label={t("fields.page.labels.volume")}
                  />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.budgetRange")} htmlFor="budget">
              <Controller
                control={control}
                name="budget"
                render={({ field }) => (
                  <RangeSlider
                    id="budget"
                    value={field.value}
                    onChange={field.onChange}
                    min={0}
                    max={10000}
                    step={250}
                    format={(v) => formatCurrency(v)}
                    aria-label={t("fields.page.labels.budget")}
                  />
                )}
              />
            </FormField>
          </Section>

          {/* ── Selects ──────────────────────────────────────── */}
          <Section
            icon={<ListChecks />}
            title={t("fields.page.sections.selects.title")}
            description={t("fields.page.sections.selects.description")}
          >
            <FormField
              label={t("fields.page.labels.country")}
              htmlFor="country"
              required
              error={errors.country?.message}
              hint={t("fields.page.hints.country")}
            >
              <Controller
                control={control}
                name="country"
                render={({ field }) => (
                  <Combobox
                    id="country"
                    value={field.value}
                    onChange={field.onChange}
                    options={options.countries}
                    placeholder={t("fields.page.placeholders.country")}
                    clearable
                    invalid={!!errors.country}
                  />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.timezone")} htmlFor="timezone">
              <Select id="timezone" options={options.timezones} {...register("timezone")} />
            </FormField>
            <FormField label={t("fields.page.labels.skills")} htmlFor="skills" required error={errors.skills?.message}>
              <Controller
                control={control}
                name="skills"
                render={({ field }) => (
                  <MultiSelect
                    id="skills"
                    value={field.value}
                    onChange={field.onChange}
                    options={SKILL_OPTIONS}
                    placeholder={t("fields.page.placeholders.skills")}
                    invalid={!!errors.skills}
                  />
                )}
              />
            </FormField>
            <FormField
              label={t("fields.page.labels.tags")}
              htmlFor="tags"
              error={errors.tags?.message}
              hint={t("fields.page.hints.tags")}
            >
              <Controller
                control={control}
                name="tags"
                render={({ field }) => (
                  <TagsInput id="tags" value={field.value} onChange={field.onChange} max={8} invalid={!!errors.tags} />
                )}
              />
            </FormField>
          </Section>

          {/* ── Choice controls ──────────────────────────────── */}
          <Section
            icon={<ToggleLeft />}
            title={t("fields.page.sections.choice.title")}
            description={t("fields.page.sections.choice.description")}
          >
            <FormField label={t("fields.page.labels.plan")} className="sm:col-span-2">
              <Controller
                control={control}
                name="plan"
                render={({ field }) => (
                  <RadioCards
                    value={field.value}
                    onChange={field.onChange}
                    options={options.plans}
                    aria-label={t("fields.page.labels.plan")}
                  />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.contact")}>
              <Controller
                control={control}
                name="contact"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onChange={field.onChange}
                    options={options.contacts}
                    orientation="horizontal"
                    aria-label={t("fields.page.labels.contact")}
                  />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.view")}>
              <Controller
                control={control}
                name="view"
                render={({ field }) => (
                  <SegmentedControl
                    value={field.value}
                    onChange={field.onChange}
                    options={options.views}
                    aria-label={t("fields.page.labels.view")}
                  />
                )}
              />
            </FormField>
            <FormField label={t("fields.page.labels.interests")} className="sm:col-span-2">
              <Controller
                control={control}
                name="interests"
                render={({ field }) => (
                  <CheckboxGroup
                    value={field.value}
                    onChange={field.onChange}
                    options={options.interests}
                    columns={2}
                    aria-label={t("fields.page.labels.interests")}
                  />
                )}
              />
            </FormField>
            <div className="rounded-lg border p-3.5">
              <Controller
                control={control}
                name="notifications"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    label={t("fields.page.toggles.notifications")}
                    description={t("fields.page.toggles.notificationsDescription")}
                  />
                )}
              />
            </div>
            <div className={`rounded-lg border p-3.5 ${errors.terms ? "border-destructive" : ""}`}>
              <Checkbox
                label={t("fields.page.toggles.terms")}
                description={t("fields.page.toggles.termsDescription")}
                {...register("terms")}
              />
              {errors.terms && <p className="mt-2 text-xs text-destructive">{errors.terms.message}</p>}
            </div>
          </Section>

          {/* ── Date & time ──────────────────────────────────── */}
          <Section
            icon={<CalendarClock />}
            title={t("fields.page.sections.dateTime.title")}
            description={t("fields.page.sections.dateTime.description")}
          >
            <FormField label={t("fields.page.labels.birthDate")} htmlFor="birthDate" required error={errors.birthDate?.message}>
              <Input id="birthDate" type="date" invalid={!!errors.birthDate} {...register("birthDate")} />
            </FormField>
            <FormField label={t("fields.page.labels.meetingTime")} htmlFor="meetingTime">
              <Input id="meetingTime" type="time" {...register("meetingTime")} />
            </FormField>
            <FormField label={t("fields.page.labels.launchAt")} htmlFor="launchAt">
              <Input id="launchAt" type="datetime-local" {...register("launchAt")} />
            </FormField>
            <FormField label={t("fields.page.labels.month")} htmlFor="month">
              <Input id="month" type="month" {...register("month")} />
            </FormField>
            <FormField label={t("fields.page.labels.week")} htmlFor="week">
              <Input id="week" type="week" {...register("week")} />
            </FormField>
            <FormField label={t("fields.page.labels.dateRange")} htmlFor="dateFrom" error={errors.dateRange?.to?.message}>
              <div className="flex items-center gap-2">
                <Input id="dateFrom" type="date" aria-label={t("fields.page.labels.startDate")} {...register("dateRange.from")} />
                <span className="text-muted-foreground">–</span>
                <Input
                  type="date"
                  aria-label={t("fields.page.labels.endDate")}
                  min={values.dateRange.from || undefined}
                  invalid={!!errors.dateRange?.to}
                  {...register("dateRange.to")}
                />
              </div>
            </FormField>
          </Section>

          {/* ── Media ────────────────────────────────────────── */}
          <Section
            icon={<ImageIcon />}
            title={t("fields.page.sections.media.title")}
            description={t("fields.page.sections.media.description")}
          >
            <FormField label={t("fields.page.labels.avatar")} htmlFor="avatar">
              <Controller
                control={control}
                name="avatar"
                render={({ field }) => <ImageUpload id="avatar" value={field.value} onChange={field.onChange} shape="circle" />}
              />
            </FormField>
            <FormField label={t("fields.page.labels.brandColor")} htmlFor="brandColor" error={errors.brandColor?.message}>
              <Controller
                control={control}
                name="brandColor"
                render={({ field }) => (
                  <ColorPicker id="brandColor" value={field.value} onChange={field.onChange} invalid={!!errors.brandColor} />
                )}
              />
            </FormField>
            <FormField
              label={t("fields.page.labels.attachments")}
              htmlFor="attachments"
              error={errors.attachments?.message}
              className="sm:col-span-2"
            >
              <Controller
                control={control}
                name="attachments"
                render={({ field }) => (
                  <FileDropzone
                    id="attachments"
                    value={field.value}
                    onChange={field.onChange}
                    accept="image/*,.pdf,.doc,.docx,.csv"
                    maxFiles={5}
                    hint={t("fields.page.hints.attachments")}
                  />
                )}
              />
            </FormField>
          </Section>

          {/* ── Advanced ─────────────────────────────────────── */}
          <Section
            icon={<ShieldCheck />}
            title={t("fields.page.sections.advanced.title")}
            description={t("fields.page.sections.advanced.description")}
          >
            <FormField
              label={t("fields.page.labels.otp")}
              htmlFor="otp"
              required
              error={errors.otp?.message}
              hint={t("fields.page.hints.otp")}
            >
              <Controller
                control={control}
                name="otp"
                render={({ field }) => <OtpInput id="otp" value={field.value} onChange={field.onChange} invalid={!!errors.otp} />}
              />
            </FormField>
            <FormField label={t("fields.page.labels.apiKey")} htmlFor="apiKey" hint={t("fields.page.hints.apiKey")}>
              <CopyInput id="apiKey" value={DEMO_API_KEY} secret />
            </FormField>

            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{t("fields.page.attributes.title")}</p>
                  <p className="text-xs text-muted-foreground">{t("fields.page.attributes.description")}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => attributes.append({ key: "", value: "" })}
                  disabled={attributes.fields.length >= 10}
                >
                  <Plus className="size-3.5" />
                  {t("common.actions.add")}
                </Button>
              </div>
              {attributes.fields.length === 0 && (
                <p className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">
                  {t("fields.page.attributes.empty")}
                </p>
              )}
              {attributes.fields.map((item, i) => (
                <div key={item.id} className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
                  <div>
                    <Input
                      placeholder={t("fields.page.attributes.keyPlaceholder")}
                      aria-label={t("fields.page.attributes.keyLabel", { index: i + 1 })}
                      invalid={!!errors.attributes?.[i]?.key}
                      {...register(`attributes.${i}.key`)}
                    />
                    {errors.attributes?.[i]?.key && (
                      <p className="mt-1 text-xs text-destructive">{errors.attributes[i]?.key?.message}</p>
                    )}
                  </div>
                  <Input
                    placeholder={t("fields.page.attributes.valuePlaceholder")}
                    aria-label={t("fields.page.attributes.valueLabel", { index: i + 1 })}
                    {...register(`attributes.${i}.value`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => attributes.remove(i)}
                    aria-label={t("fields.page.attributes.remove", { index: i + 1 })}
                  >
                    <Trash2 className="text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
          </Section>

          {/* ── States ───────────────────────────────────────── */}
          <Section
            icon={<Braces />}
            title={t("fields.page.sections.states.title")}
            description={t("fields.page.sections.states.description")}
          >
            <FormField label={t("fields.page.states.disabled")} htmlFor="stateDisabled">
              <Input id="stateDisabled" disabled value={t("fields.page.states.disabledValue")} readOnly />
            </FormField>
            <FormField label={t("fields.page.states.readOnly")} htmlFor="stateReadonly" hint={t("fields.page.states.readOnlyHint")}>
              <Input id="stateReadonly" readOnly value="INV-2026-0042" className="bg-muted/40" />
            </FormField>
            <FormField label={t("fields.page.states.withError")} htmlFor="stateError" error={t("fields.page.states.errorMessage")}>
              <Input id="stateError" invalid defaultValue="taken@company.com" />
            </FormField>
            <FormField label={t("fields.page.states.disabledSelect")} htmlFor="stateSelect">
              <Select id="stateSelect" disabled options={[{ value: "a", label: t("fields.page.states.lockedOption") }]} />
            </FormField>
          </Section>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => reset(DEFAULT_VALUES)} disabled={!isDirty}>
              {t("fields.page.resetForm")}
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {t("common.actions.submit")}
            </Button>
          </div>
        </form>

        <Card className="xl:sticky xl:top-0">
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b pb-3 sm:pb-3">
            <CardTitle>{t("fields.page.preview.title")}</CardTitle>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                errorCount ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"
              }`}
            >
              {errorCount ? t("fields.page.preview.errors", { count: errorCount }) : t("fields.page.preview.valid")}
            </span>
          </CardHeader>
          <CardContent className="p-0 sm:p-0">
            <pre className="scrollbar-slim max-h-[28rem] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-muted-foreground xl:max-h-[calc(100dvh-12rem)]">
              {JSON.stringify(values, previewReplacer, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
