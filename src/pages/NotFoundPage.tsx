import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const t = useT();

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center text-center px-4">
      <div className="relative">
        <span className="text-8xl font-extrabold tracking-widest text-primary/20 sm:text-9xl">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("errors.notFound.title")}
          </span>
        </div>
      </div>

      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        {t("errors.notFound.body")}
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" />
          {t("common.actions.goBack")}
        </Button>
        <Link to="/dashboard">
          <Button size="sm">
            <Home className="size-4" />
            {t("errors.notFound.home")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
