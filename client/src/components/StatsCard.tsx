import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  className?: string;
  testId?: string;
}

export default function StatsCard({ title, value, icon, className, testId }: StatsCardProps) {
  return (
    <Card className={className}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold" data-testid={testId}>
              {value}
            </p>
          </div>
          {icon && <div className="text-2xl">{icon}</div>}
        </div>
      </CardContent>
    </Card>
  );
}
