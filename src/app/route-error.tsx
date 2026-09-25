import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { AlertTriangle, Home, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export function RouteError() {
  const error = useRouteError();
  const t = useT();

  const isChunkError =
    error instanceof Error && /dynamically imported module|Loading chunk/i.test(error.message);

  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : isChunkError
      ? t("errors.route.newVersionTitle")
      : t("errors.route.genericTitle");

  const message = isRouteErrorResponse(error)
    ? typeof error.data === "string"
      ? error.data
      : t("errors.route.loadFailed")
    : isChunkError
      ? t("errors.route.newVersionBody")
      : error instanceof Error
        ? error.message
        : t("errors.route.genericBody");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-md break-words text-sm text-muted-foreground">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
          <RotateCw className="size-4" />
          {t("common.actions.reload")}
        </Button>
        <Link to="/dashboard">
          <Button size="sm">
            <Home className="size-4" />
            {t("errors.route.home")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
