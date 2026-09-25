import * as React from "react";
import { Bell, Mail, Smartphone, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n";

export default function NotificationsPage() {
  const { toast } = useToast();
  const t = useT();

  const [emailOrders, setEmailOrders] = React.useState(true);
  const [emailStock, setEmailStock] = React.useState(true);
  const [emailSecurity, setEmailSecurity] = React.useState(true);
  const [emailWeekly, setEmailWeekly] = React.useState(false);

  const [pushDesktop, setPushDesktop] = React.useState(true);
  const [pushSound, setPushSound] = React.useState(false);

  const [smsUrgent, setSmsUrgent] = React.useState(false);

  const handleSave = () => {
    toast({
      title: t("settings.notifications.savedTitle"),
      description: t("settings.notifications.savedBody"),
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("settings.notifications.title")}
        description={t("settings.notifications.description")}
        actions={
          <Button size="sm" onClick={handleSave}>
            <Save className="size-4" />
            {t("settings.notifications.save")}
          </Button>
        }
      />

      <div className="space-y-6">
        {/* Email Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-primary" />
              <CardTitle className="text-base font-semibold">{t("settings.notifications.email.title")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <Switch
                label={t("settings.notifications.email.orders")}
                description={t("settings.notifications.email.ordersDescription")}
                checked={emailOrders}
                onCheckedChange={setEmailOrders}
              />
            </div>

            <div className="flex items-center justify-between border-b pb-3">
              <Switch
                label={t("settings.notifications.email.stock")}
                description={t("settings.notifications.email.stockDescription")}
                checked={emailStock}
                onCheckedChange={setEmailStock}
              />
            </div>

            <div className="flex items-center justify-between border-b pb-3">
              <Switch
                label={t("settings.notifications.email.security")}
                description={t("settings.notifications.email.securityDescription")}
                checked={emailSecurity}
                onCheckedChange={setEmailSecurity}
              />
            </div>

            <div className="flex items-center justify-between">
              <Switch
                label={t("settings.notifications.email.weekly")}
                description={t("settings.notifications.email.weeklyDescription")}
                checked={emailWeekly}
                onCheckedChange={setEmailWeekly}
              />
            </div>
          </CardContent>
        </Card>

        {/* Push Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-primary" />
              <CardTitle className="text-base font-semibold">{t("settings.notifications.push.title")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <Switch
                label={t("settings.notifications.push.desktop")}
                description={t("settings.notifications.push.desktopDescription")}
                checked={pushDesktop}
                onCheckedChange={setPushDesktop}
              />
            </div>

            <div className="flex items-center justify-between">
              <Switch
                label={t("settings.notifications.push.sound")}
                description={t("settings.notifications.push.soundDescription")}
                checked={pushSound}
                onCheckedChange={setPushSound}
              />
            </div>
          </CardContent>
        </Card>

        {/* SMS alerts */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Smartphone className="size-4 text-primary" />
              <CardTitle className="text-base font-semibold">{t("settings.notifications.sms.title")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Switch
                label={t("settings.notifications.sms.critical")}
                description={t("settings.notifications.sms.criticalDescription")}
                checked={smsUrgent}
                onCheckedChange={setSmsUrgent}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
