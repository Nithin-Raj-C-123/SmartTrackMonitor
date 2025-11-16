import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { useTheme } from "@/lib/theme-provider";
import { Volume2, RefreshCw, Palette, Database } from "lucide-react";

export default function Settings() {
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState([10]);
  const { theme } = useTheme();
  const { toast } = useToast();

  useEffect(() => {
    const savedSoundAlerts = localStorage.getItem("sound-alerts-enabled");
    const savedInterval = localStorage.getItem("auto-refresh-interval");
    
    if (savedSoundAlerts !== null) {
      setSoundAlerts(savedSoundAlerts === "true");
    }
    if (savedInterval !== null) {
      setAutoRefreshInterval([parseInt(savedInterval)]);
    }
  }, []);

  const handleSoundAlertsChange = (enabled: boolean) => {
    setSoundAlerts(enabled);
    localStorage.setItem("sound-alerts-enabled", enabled.toString());
    toast({
      title: "Settings Updated",
      description: `Sound alerts ${enabled ? "enabled" : "disabled"}`,
    });
  };

  const handleIntervalChange = (value: number[]) => {
    setAutoRefreshInterval(value);
    localStorage.setItem("auto-refresh-interval", value[0].toString());
    toast({
      title: "Settings Updated",
      description: `Auto-refresh interval set to ${value[0]} seconds`,
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure system preferences and behavior
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              <CardTitle>Appearance</CardTitle>
            </div>
            <CardDescription>
              Customize the visual appearance of the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Theme</Label>
                <p className="text-sm text-muted-foreground">
                  Current theme: {theme === "dark" ? "Dark" : "Light"}
                </p>
              </div>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5" />
              <CardTitle>Alert Settings</CardTitle>
            </div>
            <CardDescription>
              Configure notification and alert behavior
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sound-alerts">Sound Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Play sound when critical faults detected
                </p>
              </div>
              <Switch
                id="sound-alerts"
                checked={soundAlerts}
                onCheckedChange={handleSoundAlertsChange}
                data-testid="switch-sound-alerts"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              <CardTitle>Auto-Refresh</CardTitle>
            </div>
            <CardDescription>
              Configure automatic data refresh interval
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Refresh Interval</Label>
                <span className="text-sm font-mono text-muted-foreground">
                  {autoRefreshInterval[0]}s
                </span>
              </div>
              <Slider
                value={autoRefreshInterval}
                onValueChange={handleIntervalChange}
                min={5}
                max={60}
                step={5}
                className="w-full"
                data-testid="slider-refresh-interval"
              />
              <p className="text-xs text-muted-foreground">
                Data will refresh every {autoRefreshInterval[0]} seconds when auto-refresh is enabled
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              <CardTitle>System Information</CardTitle>
            </div>
            <CardDescription>
              Application and database details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version:</span>
              <span className="font-mono">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Database:</span>
              <span className="font-mono">PostgreSQL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Real-time Updates:</span>
              <span className="font-mono">WebSocket</span>
            </div>
            <div className="pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Smart Railway Track Inspection System provides real-time monitoring,
                GPS tracking, and comprehensive inspection management for railway infrastructure.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>
            Manage application data and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Reset All Settings</Label>
              <p className="text-sm text-muted-foreground">
                Reset all preferences to default values
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("sound-alerts-enabled");
                localStorage.removeItem("auto-refresh-interval");
                setSoundAlerts(true);
                setAutoRefreshInterval([10]);
                toast({
                  title: "Settings Reset",
                  description: "All settings have been reset to defaults",
                });
              }}
              data-testid="button-reset-settings"
            >
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
