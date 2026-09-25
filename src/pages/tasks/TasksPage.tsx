import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ArrowRight, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { RowActions, type RowActionItem } from "@/components/ui/row-actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { t as translate, useT, type TFunction } from "@/i18n";
import { cn, formatDate } from "@/lib/utils";

type TaskStatus = "todo" | "in_progress" | "review" | "done";
type TaskPriority = "high" | "medium" | "low";

interface TaskItem {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  dueDate: string; // YYYY-MM-DD
  status: TaskStatus;
}

const STATUSES: TaskStatus[] = ["todo", "in_progress", "review", "done"];
const PRIORITIES: TaskPriority[] = ["high", "medium", "low"];

interface Column {
  id: TaskStatus;
  title: string;
}

const ASSIGNEES = ["Alice Johnson", "Bob Smith", "Carol Davis", "Eve Martinez", "Grace Lee"];

const priorityBadges: Record<TaskPriority, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  low: "bg-muted text-muted-foreground border-border",
};

const pad = (n: number) => String(n).padStart(2, "0");
const daysFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const initialTasks: TaskItem[] = [
  { id: "t1", title: "Implement Auth Flow & JWT refresh", description: "Hook up session tokens and secure cookies", priority: "high", assignee: "Alice Johnson", dueDate: daysFromNow(1), status: "todo" },
  { id: "t6", title: "Write API integration tests", description: "Cover users, products, and orders endpoints", priority: "medium", assignee: "Grace Lee", dueDate: daysFromNow(5), status: "todo" },
  { id: "t2", title: "Set up 19 Theme Palettes", description: "Verify contrast ratios across dark & light modes", priority: "medium", assignee: "Bob Smith", dueDate: daysFromNow(-1), status: "in_progress" },
  { id: "t3", title: "Optimize Table Virtualization", description: "Ensure smooth scrolling on 10,000+ data rows", priority: "medium", assignee: "Eve Martinez", dueDate: daysFromNow(2), status: "in_progress" },
  { id: "t4", title: "User Persona Testing", description: "Collect usability feedback from design partners", priority: "low", assignee: "Carol Davis", dueDate: daysFromNow(6), status: "review" },
  { id: "t5", title: "Vite + Tailwind Scaffold", description: "Initialize bundler with strict TypeScript configs", priority: "high", assignee: "Alice Johnson", dueDate: daysFromNow(-4), status: "done" },
];

const createTaskSchema = (t: TFunction) =>
  z.object({
    title: z.string().trim().min(2, t("workspace.tasks.validation.titleMin")),
    description: z.string().trim().max(300, t("workspace.tasks.validation.descriptionMax", { max: 300 })),
    priority: z.enum(["high", "medium", "low"]),
    assignee: z.string().min(1),
    dueDate: z.string().min(1, t("workspace.tasks.validation.dueDateRequired")),
    status: z.enum(["todo", "in_progress", "review", "done"]),
  });

type TaskFormValues = z.infer<ReturnType<typeof createTaskSchema>>;

function formatDue(date: string, done: boolean) {
  const [y, m, d] = date.split("-").map(Number);
  const due = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  const label =
    diff === 0 ? translate("common.time.today")
      : diff === 1 ? translate("workspace.tasks.tomorrow")
      : diff === -1 ? translate("common.time.yesterday")
      : formatDate(due, { month: "short", day: "numeric" });
  return { label, overdue: !done && diff < 0 };
}

export default function TasksPage() {
  const { toast } = useToast();
  const t = useT();
  const taskSchema = React.useMemo(() => createTaskSchema(t), [t]);
  const columns = React.useMemo<Column[]>(
    () => STATUSES.map((id) => ({ id, title: t(`workspace.tasks.columns.${id}`) })),
    [t],
  );
  const priorityOptions = React.useMemo(
    () => PRIORITIES.map((p) => ({ label: t(`workspace.tasks.priorities.${p}`), value: p })),
    [t],
  );
  const columnTitle = (id: UniqueIdentifier | undefined) => columns.find((c) => c.id === id)?.title ?? "";
  const [tasks, setTasks] = React.useState<TaskItem[]>(initialTasks);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<TaskItem | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState<TaskItem | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({ resolver: zodResolver(taskSchema) });

  const activeTask = tasks.find((task) => task.id === activeId) ?? null;
  const taskTitle = (id: UniqueIdentifier) => tasks.find((task) => task.id === id)?.title ?? "";

  const announcements: Announcements = {
    onDragStart: ({ active }) => t("workspace.tasks.dnd.pickedUp", { title: taskTitle(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t("workspace.tasks.dnd.over", { title: taskTitle(active.id), column: columnTitle(over.id) })
        : t("workspace.tasks.dnd.notOver", { title: taskTitle(active.id) }),
    onDragEnd: ({ active, over }) =>
      over
        ? t("workspace.tasks.dnd.dropped", { title: taskTitle(active.id), column: columnTitle(over.id) })
        : t("workspace.tasks.dnd.droppedNowhere", { title: taskTitle(active.id) }),
    onDragCancel: ({ active }) => t("workspace.tasks.dnd.cancelled", { title: taskTitle(active.id) }),
  };

  const moveTask = React.useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) => {
      const task = prev.find((item) => item.id === id);
      if (!task || task.status === status) return prev;
      return [...prev.filter((item) => item.id !== id), { ...task, status }];
    });
  }, []);

  const handleDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    if (!e.over) return;
    const task = tasks.find((item) => item.id === e.active.id);
    const status = e.over.id as TaskStatus;
    if (task && task.status !== status) {
      moveTask(task.id, status);
      toast({
        title: t("workspace.tasks.toast.moved"),
        description: t("workspace.tasks.toast.movedDescription", { title: task.title, column: columnTitle(status) }),
      });
    }
  };

  const openCreate = (status: TaskStatus = "todo") => {
    setEditing(null);
    reset({
      title: "",
      description: "",
      priority: "medium",
      assignee: ASSIGNEES[0],
      dueDate: daysFromNow(7),
      status,
    });
    setModalOpen(true);
  };

  const openEdit = (task: TaskItem) => {
    setEditing(task);
    reset({ ...task });
    setModalOpen(true);
  };

  const onSubmit = (values: TaskFormValues) => {
    if (editing) {
      setTasks((prev) => prev.map((item) => (item.id === editing.id ? { ...item, ...values } : item)));
      toast({ title: t("workspace.tasks.toast.updated"), description: values.title, tone: "success" });
    } else {
      setTasks((prev) => [...prev, { id: `t_${Date.now()}`, ...values }]);
      toast({
        title: t("workspace.tasks.toast.created"),
        description: t("workspace.tasks.toast.createdDescription", { title: values.title }),
        tone: "success",
      });
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setTasks((prev) => prev.filter((item) => item.id !== deleting.id));
    toast({ title: t("workspace.tasks.toast.deleted"), description: deleting.title });
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("workspace.tasks.title")}
        description={t("workspace.tasks.description")}
        actions={
          <Button size="sm" onClick={() => openCreate()}>
            <Plus className="size-4" />
            {t("workspace.tasks.newTask")}
          </Button>
        }
      />

      <DndContext
        sensors={sensors}
        accessibility={{
          announcements,
          screenReaderInstructions: { draggable: t("workspace.tasks.dnd.instructions") },
        }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="scrollbar-slim -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-2 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 xl:mx-0 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-0">
          {columns.map((col) => (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={tasks.filter((task) => task.status === col.id)}
              onAdd={() => openCreate(col.id)}
              renderTask={(task) => (
                <DraggableTask
                  key={task.id}
                  task={task}
                  actions={[
                    { label: t("common.actions.edit"), icon: <Pencil className="size-3.5" />, onClick: () => openEdit(task) },
                    ...columns.filter((c) => c.id !== task.status).map((c) => ({
                      label: t("workspace.tasks.moveTo", { column: c.title }),
                      icon: <ArrowRight className="size-3.5" />,
                      onClick: () => moveTask(task.id, c.id),
                    })),
                    {
                      label: t("common.actions.delete"),
                      icon: <Trash2 className="size-3.5" />,
                      tone: "destructive" as const,
                      onClick: () => setDeleting(task),
                    },
                  ]}
                />
              )}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask ? <TaskCard task={activeTask} className="rotate-2 cursor-grabbing shadow-overlay" /> : null}
        </DragOverlay>
      </DndContext>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t("workspace.tasks.editTask") : t("workspace.tasks.newTask")}
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit" form="task-form">
              {editing ? t("common.actions.saveChanges") : t("workspace.tasks.createTask")}
            </Button>
          </div>
        }
      >
        <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label={t("workspace.tasks.form.title")} htmlFor="task-title" required error={errors.title?.message}>
            <Input
              id="task-title"
              placeholder={t("workspace.tasks.form.titlePlaceholder")}
              invalid={!!errors.title}
              {...register("title")}
            />
          </FormField>
          <FormField
            label={t("workspace.tasks.form.description")}
            htmlFor="task-description"
            error={errors.description?.message}
          >
            <Textarea id="task-description" rows={3} {...register("description")} />
          </FormField>
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
            <FormField label={t("workspace.tasks.form.status")} htmlFor="task-status">
              <Select id="task-status" options={columns.map((c) => ({ label: c.title, value: c.id }))} {...register("status")} />
            </FormField>
            <FormField label={t("workspace.tasks.form.priority")} htmlFor="task-priority">
              <Select id="task-priority" options={priorityOptions} {...register("priority")} />
            </FormField>
            <FormField label={t("workspace.tasks.form.assignee")} htmlFor="task-assignee">
              <Select id="task-assignee" options={ASSIGNEES.map((a) => ({ label: a, value: a }))} {...register("assignee")} />
            </FormField>
            <FormField label={t("workspace.tasks.form.dueDate")} htmlFor="task-due" required error={errors.dueDate?.message}>
              <Input id="task-due" type="date" invalid={!!errors.dueDate} {...register("dueDate")} />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("workspace.tasks.confirmDelete.title")}
        description={deleting ? t("workspace.tasks.confirmDelete.description", { title: deleting.title }) : undefined}
        confirmLabel={t("common.actions.delete")}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function BoardColumn({
  column,
  tasks,
  onAdd,
  renderTask,
}: {
  column: Column;
  tasks: TaskItem[];
  onAdd: () => void;
  renderTask: (task: TaskItem) => React.ReactNode;
}) {
  const t = useT();
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-[85%] shrink-0 snap-start flex-col rounded-xl border bg-muted/40 p-3 transition-colors min-[500px]:w-72 sm:p-4 xl:w-auto",
        isOver && "border-primary bg-primary/5",
      )}
    >
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground">{column.title}</h3>
          <Badge variant="secondary" className="px-1.5 text-[10px]">
            {tasks.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={onAdd}
          aria-label={t("workspace.tasks.addTaskTo", { column: column.title })}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <div className="flex min-h-24 flex-1 flex-col gap-3">
        {tasks.map(renderTask)}
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
            {t("workspace.tasks.dropHere")}
          </div>
        )}
      </div>
    </div>
  );
}

function DraggableTask({ task, actions }: { task: TaskItem; actions: RowActionItem[] }) {
  const t = useT();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), touchAction: "manipulation" }}
      className={cn("cursor-grab outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg", isDragging && "opacity-40")}
      {...listeners}
      {...attributes}
      aria-roledescription={t("workspace.tasks.draggableTask")}
    >
      <TaskCard task={task} actions={actions} />
    </div>
  );
}

function TaskCard({
  task,
  actions,
  className,
}: {
  task: TaskItem;
  actions?: RowActionItem[];
  className?: string;
}) {
  const t = useT();
  const due = formatDue(task.dueDate, task.status === "done");
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const stopActivationKeys = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") e.stopPropagation();
  };

  return (
    <Card className={cn("select-none p-3.5 shadow-sm transition-shadow hover:shadow-md", className)}>
      <div className="flex items-start justify-between gap-2">
        <Badge variant="outline" className={cn("text-[10px]", priorityBadges[task.priority])}>
          {t(`workspace.tasks.priorities.${task.priority}`)}
        </Badge>
        {actions && (
          <div onMouseDown={stop} onTouchStart={stop} onKeyDown={stopActivationKeys} className="-me-1.5 -mt-1.5">
            <RowActions actions={actions} />
          </div>
        )}
      </div>

      <p className={cn("mt-2 text-sm font-semibold text-foreground", task.status === "done" && "line-through opacity-70")}>
        {task.title}
      </p>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
        <div className={cn("flex items-center gap-1.5", due.overdue && "font-medium text-destructive")}>
          <Clock className="size-3.5" />
          <span>{due.overdue ? t("workspace.tasks.overdueLabel", { date: due.label }) : due.label}</span>
        </div>
        <Avatar name={task.assignee} size="sm" />
      </div>
    </Card>
  );
}
