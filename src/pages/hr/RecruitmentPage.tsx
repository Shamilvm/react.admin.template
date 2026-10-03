import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowRight, BriefcaseBusiness, CalendarClock, Clock, Handshake, MapPin, Plus, Star, Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { Tabs } from "@/components/ui/tabs";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useCandidates, useCreateJob, useJobs, useMoveCandidate } from "@/hooks/use-hr";
import { t as translate, useT } from "@/i18n";
import {
  CANDIDATE_STAGES, DEPARTMENTS, EMPLOYEES, EMPLOYMENT_TYPES, WORK_MODES, employeeById,
  type Candidate, type CandidateStage, type JobOpening, type JobStatus,
} from "@/lib/mock/hr";
import { cn, formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";
import { SummaryTile } from "../finance/summary-tile";
import {
  departmentAccent, departmentName, employmentTypeLabel, jobStatusLabel, jobTone, localDate, stageLabel, workModeLabel,
} from "./hr-labels";

type Tab = "pipeline" | "openings";

const STAGE_ACCENT: Record<CandidateStage, string> = {
  applied: "bg-muted-foreground",
  screening: "bg-info",
  interview: "bg-warning",
  offer: "bg-violet-500",
  hired: "bg-success",
};

export default function RecruitmentPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = React.useState<Tab>("pipeline");
  const [jobFilter, setJobFilter] = React.useState("");
  const { data: jobs = [], isLoading: jobsLoading } = useJobs();
  const { data: candidates = [], isLoading } = useCandidates();
  const postOpen = params.get("post") === "1";
  const setPostOpen = (open: boolean) => setParams(open ? { post: "1" } : {}, { replace: true });

  const active = candidates.filter((c) => c.stage !== "hired");
  const openJobs = jobs.filter((j) => j.status === "open");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("hr.recruitment.title")}
        description={t("hr.recruitment.description")}
        actions={
          <Button size="sm" onClick={() => setPostOpen(true)}>
            <Plus /> {t("hr.recruitment.postJob")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryTile
          label={t("hr.recruitment.summary.openJobs")}
          value={String(openJobs.length)}
          caption={t("hr.recruitment.applicants", { count: candidates.length })}
          icon={<BriefcaseBusiness />}
          className="bg-primary/10 text-primary"
        />
        <SummaryTile
          label={t("hr.recruitment.summary.candidates")}
          value={String(active.length)}
          caption={stageLabel("screening") + " · " + candidates.filter((c) => c.stage === "screening").length}
          icon={<Users />}
          className="bg-info/10 text-info"
        />
        <SummaryTile
          label={t("hr.recruitment.summary.interviews")}
          value={String(candidates.filter((c) => c.stage === "interview").length)}
          caption={stageLabel("interview")}
          icon={<CalendarClock />}
          className="bg-warning/10 text-warning"
        />
        <SummaryTile
          label={t("hr.recruitment.summary.offers")}
          value={String(candidates.filter((c) => c.stage === "offer").length)}
          caption={stageLabel("hired") + " · " + candidates.filter((c) => c.stage === "hired").length}
          icon={<Handshake />}
          className="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Tabs
          tabs={[
            { id: "pipeline", label: t("hr.recruitment.tabs.pipeline") },
            { id: "openings", label: t("hr.recruitment.tabs.openings") },
          ]}
          active={tab}
          onChange={(v) => setTab(v as Tab)}
          className="sm:flex-1"
        />
        {tab === "pipeline" && (
          <Select
            aria-label={t("hr.recruitment.allJobs")}
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            options={[{ label: t("hr.recruitment.allJobs"), value: "" }, ...jobs.map((j) => ({ label: j.title, value: j.id }))]}
            className="sm:w-64"
          />
        )}
      </div>

      {tab === "pipeline" ? (
        isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {CANDIDATE_STAGES.map((s) => <Skeleton key={s} className="h-96 rounded-xl" />)}
          </div>
        ) : (
          <Pipeline candidates={candidates.filter((c) => !jobFilter || c.jobId === jobFilter)} jobs={jobs} />
        )
      ) : (
        <Openings
          jobs={jobs}
          loading={jobsLoading}
          candidates={candidates}
          onViewPipeline={(id) => {
            setJobFilter(id);
            setTab("pipeline");
          }}
        />
      )}

      <PostJobModal open={postOpen} onClose={() => setPostOpen(false)} />
    </div>
  );
}

function Pipeline({ candidates, jobs }: { candidates: Candidate[]; jobs: JobOpening[] }) {
  const t = useT();
  const { toast } = useToast();
  const move = useMoveCandidate();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );
  const jobTitle = (id: string) => jobs.find((j) => j.id === id)?.title ?? "";
  const activeCandidate = candidates.find((c) => c.id === activeId);

  const moveTo = (c: Candidate, stage: CandidateStage) => {
    if (c.stage === stage) return;
    move.mutate({ id: c.id, stage });
    toast({ title: stageLabel(stage), description: t("hr.recruitment.moved", { name: c.name, stage: stageLabel(stage) }) });
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const c = candidates.find((x) => x.id === e.active.id);
    if (c && e.over) moveTo(c, e.over.id as CandidateStage);
  };

  return (
    <DndContext
      sensors={sensors}
      accessibility={{ screenReaderInstructions: { draggable: t("workspace.tasks.dnd.instructions") } }}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="scrollbar-slim -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-2 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0">
        {CANDIDATE_STAGES.map((stage) => {
          const list = candidates.filter((c) => c.stage === stage);
          return (
            <StageColumn key={stage} stage={stage} count={list.length}>
              {list.map((c) => (
                <DraggableCandidate
                  key={c.id}
                  candidate={c}
                  jobTitle={jobTitle(c.jobId)}
                  onMove={(s) => moveTo(c, s)}
                />
              ))}
            </StageColumn>
          );
        })}
      </div>
      <DragOverlay>
        {activeCandidate && <CandidateCard candidate={activeCandidate} jobTitle={jobTitle(activeCandidate.jobId)} dragging />}
      </DragOverlay>
    </DndContext>
  );
}

function StageColumn({ stage, count, children }: { stage: CandidateStage; count: number; children: React.ReactNode }) {
  const t = useT();
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex w-[17rem] min-w-0 shrink-0 snap-start flex-col rounded-xl border bg-muted/40 transition-colors xl:w-auto",
        isOver && "border-primary/50 bg-primary/5",
      )}
    >
      <header className="flex items-center gap-2 px-3 py-3">
        <span className={cn("size-2.5 rounded-full", STAGE_ACCENT[stage])} />
        <h3 className="text-sm font-semibold">{stageLabel(stage)}</h3>
        <span className="ms-auto rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">{count}</span>
      </header>
      <div className="flex min-h-40 flex-1 flex-col gap-2 px-2 pb-2">
        {count === 0 ? (
          <p className="m-auto py-8 text-xs text-muted-foreground">{t("hr.recruitment.empty")}</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function DraggableCandidate({
  candidate,
  jobTitle,
  onMove,
}: {
  candidate: Candidate;
  jobTitle: string;
  onMove: (stage: CandidateStage) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: candidate.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn("touch-manipulation", isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
    >
      <CandidateCard candidate={candidate} jobTitle={jobTitle} onMove={onMove} />
    </div>
  );
}

function CandidateCard({
  candidate,
  jobTitle,
  onMove,
  dragging,
}: {
  candidate: Candidate;
  jobTitle: string;
  onMove?: (stage: CandidateStage) => void;
  dragging?: boolean;
}) {
  const t = useT();
  return (
    <article
      className={cn(
        "cursor-grab rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-card active:cursor-grabbing",
        dragging && "rotate-2 shadow-overlay",
      )}
    >
      <div className="flex items-start gap-2.5">
        <Avatar name={candidate.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{candidate.name}</p>
          <p className="truncate text-xs text-muted-foreground">{jobTitle}</p>
        </div>
        {onMove && (
          <div onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <RowActions
              actions={CANDIDATE_STAGES.filter((s) => s !== candidate.stage).map((s) => ({
                label: t("hr.recruitment.moveTo", { stage: stageLabel(s) }),
                icon: <ArrowRight className="size-3.5" />,
                onClick: () => onMove(s),
              }))}
            />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-0.5" aria-label={`${candidate.rating}/5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn("size-3.5", i < candidate.rating ? "fill-warning text-warning" : "text-muted-foreground/30")}
          />
        ))}
        <span className="ms-auto rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{candidate.source}</span>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" /> {formatRelativeTime(`${candidate.appliedAt}T12:00:00Z`)}
        </span>
        <span>{t("hr.recruitment.experience", { count: candidate.experience })}</span>
      </div>
    </article>
  );
}

function Openings({
  jobs,
  loading,
  candidates,
  onViewPipeline,
}: {
  jobs: JobOpening[];
  loading: boolean;
  candidates: Candidate[];
  onViewPipeline: (jobId: string) => void;
}) {
  const t = useT();
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => {
        const list = candidates.filter((c) => c.jobId === job.id);
        const manager = employeeById(job.hiringManagerId);
        return (
          <section key={job.id} className="flex flex-col rounded-xl border bg-card p-4 shadow-card sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium text-white", departmentAccent[job.departmentId])}>
                {departmentName(job.departmentId)}
              </span>
              <StatusBadge tone={jobTone[job.status]}>{jobStatusLabel(job.status)}</StatusBadge>
            </div>
            <h3 className="mt-3 font-semibold">{job.title}</h3>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {job.location}
              </span>
              <span>{employmentTypeLabel(job.employmentType)}</span>
              <span>{workModeLabel(job.workMode)}</span>
            </div>
            <p className="numeric mt-3 text-sm font-semibold">
              {t("hr.recruitment.salaryRange", { min: formatCurrency(job.salaryMin), max: formatCurrency(job.salaryMax) })}
            </p>

            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-muted">
              {CANDIDATE_STAGES.map((s) => {
                const n = list.filter((c) => c.stage === s).length;
                return n ? <div key={s} className={STAGE_ACCENT[s]} style={{ width: `${(n / list.length) * 100}%` }} title={`${stageLabel(s)}: ${n}`} /> : null;
              })}
            </div>
            <p className="mb-4 mt-1.5 text-xs text-muted-foreground">{t("hr.recruitment.applicants", { count: list.length })}</p>

            <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar name={manager?.name} size="xs" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{manager?.name}</p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {t("hr.recruitment.posted", { date: formatDate(localDate(job.postedAt), { month: "short", day: "numeric" }) })}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onViewPipeline(job.id)}>
                {t("hr.recruitment.viewPipeline")} <ArrowRight />
              </Button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

const createJobSchema = () =>
  z
    .object({
      title: z.string().trim().min(3, translate("hr.recruitment.form.validation.title")),
      departmentId: z.string().min(1),
      location: z.string().trim().min(2, translate("hr.recruitment.form.validation.location")),
      employmentType: z.enum(EMPLOYMENT_TYPES),
      workMode: z.enum(WORK_MODES),
      salaryMin: z.coerce.number({ invalid_type_error: translate("hr.recruitment.form.validation.salary") }).positive(translate("hr.recruitment.form.validation.salary")),
      salaryMax: z.coerce.number({ invalid_type_error: translate("hr.recruitment.form.validation.salary") }).positive(translate("hr.recruitment.form.validation.salary")),
      hiringManagerId: z.string().min(1),
    })
    .refine((v) => v.salaryMax > v.salaryMin, { path: ["salaryMax"], message: translate("hr.recruitment.form.validation.range") });

type JobForm = z.infer<ReturnType<typeof createJobSchema>>;

const JOB_DEFAULTS: JobForm = {
  title: "",
  departmentId: "eng",
  location: "",
  employmentType: "full_time",
  workMode: "hybrid",
  salaryMin: 100_000,
  salaryMax: 130_000,
  hiringManagerId: "e2",
};

function PostJobModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { toast } = useToast();
  const create = useCreateJob();
  const schema = React.useMemo(() => createJobSchema(), []);
  const status = React.useRef<JobStatus>("open");
  const { register, handleSubmit, reset, formState: { errors } } = useForm<JobForm>({
    resolver: zodResolver(schema),
    defaultValues: JOB_DEFAULTS,
  });

  React.useEffect(() => {
    if (open) reset(JOB_DEFAULTS);
  }, [open, reset]);

  const managers = EMPLOYEES.filter((e) => EMPLOYEES.some((r) => r.managerId === e.id));

  const onSubmit = async (values: JobForm) => {
    await create.mutateAsync({ ...values, status: status.current });
    toast(
      status.current === "open"
        ? { title: t("hr.recruitment.form.toast.title"), description: t("hr.recruitment.form.toast.body", { title: values.title }), tone: "success" }
        : { title: t("hr.recruitment.form.toast.draftTitle"), description: values.title },
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={t("hr.recruitment.form.title")}
      description={t("hr.recruitment.form.description")}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" form="job-form" variant="secondary" disabled={create.isPending} onClick={() => (status.current = "draft")}>
            {t("hr.recruitment.form.saveDraft")}
          </Button>
          <Button type="submit" form="job-form" loading={create.isPending} onClick={() => (status.current = "open")}>
            {t("hr.recruitment.form.publish")}
          </Button>
        </div>
      }
    >
      <form id="job-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label={t("hr.recruitment.form.jobTitle")} htmlFor="job-title" required error={errors.title?.message}>
          <Input id="job-title" placeholder={t("hr.recruitment.form.jobTitlePlaceholder")} invalid={!!errors.title} {...register("title")} />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={t("hr.recruitment.form.department")} htmlFor="job-dept">
            <Select id="job-dept" options={DEPARTMENTS.map((d) => ({ label: d.name, value: d.id }))} {...register("departmentId")} />
          </FormField>
          <FormField label={t("hr.recruitment.form.location")} htmlFor="job-location" required error={errors.location?.message}>
            <Input id="job-location" placeholder={t("hr.recruitment.form.locationPlaceholder")} invalid={!!errors.location} {...register("location")} />
          </FormField>
          <FormField label={t("hr.recruitment.form.type")} htmlFor="job-type">
            <Select id="job-type" options={EMPLOYMENT_TYPES.map((v) => ({ label: employmentTypeLabel(v), value: v }))} {...register("employmentType")} />
          </FormField>
          <FormField label={t("hr.recruitment.form.workMode")} htmlFor="job-mode">
            <Select id="job-mode" options={WORK_MODES.map((v) => ({ label: workModeLabel(v), value: v }))} {...register("workMode")} />
          </FormField>
          <FormField label={t("hr.recruitment.form.salaryMin")} htmlFor="job-min" required error={errors.salaryMin?.message}>
            <Input id="job-min" type="number" min={0} step={1000} invalid={!!errors.salaryMin} {...register("salaryMin")} />
          </FormField>
          <FormField label={t("hr.recruitment.form.salaryMax")} htmlFor="job-max" required error={errors.salaryMax?.message}>
            <Input id="job-max" type="number" min={0} step={1000} invalid={!!errors.salaryMax} {...register("salaryMax")} />
          </FormField>
        </div>
        <FormField label={t("hr.recruitment.form.manager")} htmlFor="job-manager">
          <Select id="job-manager" options={managers.map((m) => ({ label: `${m.name} — ${m.title}`, value: m.id }))} {...register("hiringManagerId")} />
        </FormField>
      </form>
    </Modal>
  );
}
