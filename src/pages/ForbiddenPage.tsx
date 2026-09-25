import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const t = useT();

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center text-center px-4">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
        <ShieldAlert className="size-8" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {t("errors.forbidden.title")}
      </h1>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {t("errors.forbidden.body")}
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" />
          {t("common.actions.goBack")}
        </Button>
        <Link to="/dashboard">
          <Button size="sm">
            <Home className="size-4" />
            {t("errors.forbidden.home")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
