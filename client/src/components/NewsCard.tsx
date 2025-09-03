import { CheckCircle, XCircle, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Article } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface NewsCardProps {
  article: Article;
  compact?: boolean;
}

export default function NewsCard({ article, compact = false }: NewsCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-4 w-4 text-verified" />;
      case "flagged":
        return <XCircle className="h-4 w-4 text-flagged" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="badge-verified">Verified</Badge>;
      case "flagged":
        return <Badge className="badge-flagged">Flagged</Badge>;
      default:
        return <Badge className="badge-pending">Pending</Badge>;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      politics: "bg-blue-100 text-blue-800",
      sports: "bg-green-100 text-green-800",
      technology: "bg-purple-100 text-purple-800",
      entertainment: "bg-pink-100 text-pink-800",
      business: "bg-orange-100 text-orange-800",
      health: "bg-red-100 text-red-800",
      education: "bg-indigo-100 text-indigo-800",
      environment: "bg-emerald-100 text-emerald-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  if (compact) {
    return (
      <Card className="news-card" data-testid={`card-article-${article.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start space-x-4">
            {article.imageUrl && (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-16 h-12 object-cover rounded"
                data-testid={`img-article-${article.id}`}
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                {article.categoryId && (
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getCategoryColor("general")}`}
                    data-testid={`badge-category-${article.id}`}
                  >
                    Category
                  </Badge>
                )}
                <div className="flex items-center space-x-1">
                  {getStatusIcon(article.status || "pending")}
                  {getStatusBadge(article.status || "pending")}
                </div>
              </div>
              <h3 className="font-semibold text-sm line-clamp-2 mb-1" data-testid={`title-article-${article.id}`}>
                {article.title}
              </h3>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span data-testid={`source-article-${article.id}`}>{article.source || "Unknown Source"}</span>
                <span data-testid={`time-article-${article.id}`}>
                  {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="news-card" data-testid={`card-article-${article.id}`}>
      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-48 object-cover"
          data-testid={`img-article-${article.id}`}
        />
      )}
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          {article.categoryId && (
            <Badge 
              variant="outline" 
              className={`text-xs ${getCategoryColor("general")}`}
              data-testid={`badge-category-${article.id}`}
            >
              Category
            </Badge>
          )}
          <div className="flex items-center space-x-1">
            {getStatusIcon(article.status || "pending")}
            {getStatusBadge(article.status || "pending")}
          </div>
        </div>
        
        <h4 className="text-lg font-semibold mb-2 line-clamp-2" data-testid={`title-article-${article.id}`}>
          {article.title}
        </h4>
        
        {article.content && (
          <p className="text-muted-foreground text-sm mb-3 line-clamp-3" data-testid={`content-article-${article.id}`}>
            {article.content}
          </p>
        )}
        
        {article.status === "flagged" && article.factCheckSummary && (
          <div className="mt-4 p-3 bg-flagged/10 rounded-lg border border-flagged/20">
            <p className="text-xs text-flagged">
              <CheckCircle className="inline h-3 w-3 mr-1" />
              <strong>Fact-Check:</strong> {article.factCheckSummary}
            </p>
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span data-testid={`source-article-${article.id}`}>{article.source || "Unknown Source"}</span>
          <span data-testid={`time-article-${article.id}`}>
            {article.reviewedAt ? 
              `${article.status === "verified" ? "Verified" : "Flagged"} ${formatDistanceToNow(new Date(article.reviewedAt), { addSuffix: true })}` :
              formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })
            }
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
