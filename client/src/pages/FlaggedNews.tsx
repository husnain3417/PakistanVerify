import { useQuery } from "@tanstack/react-query";
import { TriangleAlert, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Article } from "@shared/schema";
import NewsCard from "@/components/NewsCard";

export default function FlaggedNews() {
  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles", "flagged"],
    retry: false,
  });

  const flaggedArticles = articles?.filter(article => article.status === "flagged") || [];

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse bg-muted rounded-lg h-32"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-muted rounded-lg h-48"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold flex items-center">
          <TriangleAlert className="text-flagged mr-3 h-8 w-8" />
          Flagged Content
        </h2>
        <div className="bg-flagged/10 border border-flagged/20 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <Info className="inline h-4 w-4 text-flagged mr-2" />
            These articles have been identified as containing misleading or false information.
          </p>
        </div>
      </div>

      {/* Warning Banner */}
      <Alert className="border-flagged/20 bg-flagged/10">
        <TriangleAlert className="h-4 w-4 text-flagged" />
        <AlertDescription className="text-flagged">
          <strong>Content Warning:</strong> The articles below have been flagged for containing misinformation, unverified claims, or misleading content. They are displayed here for educational purposes and to promote media literacy.
        </AlertDescription>
      </Alert>

      {/* Flagged Articles */}
      {flaggedArticles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="flagged-articles-grid">
          {flaggedArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-muted/50 rounded-lg">
          <TriangleAlert className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No flagged content</h3>
          <p className="text-muted-foreground">
            This is good news! No articles have been flagged as misinformation recently.
          </p>
        </div>
      )}

      {/* How to Report */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Help Us Fight Misinformation</h3>
        <p className="text-muted-foreground mb-4">
          If you encounter suspicious content, report it to our fact-checking team:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-secondary rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Info className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-medium mb-2">Submit Link</h4>
            <p className="text-xs text-muted-foreground">Share the URL of suspicious content</p>
          </div>
          <div className="text-center p-4 bg-secondary rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <TriangleAlert className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-medium mb-2">Provide Context</h4>
            <p className="text-xs text-muted-foreground">Explain why it's suspicious</p>
          </div>
          <div className="text-center p-4 bg-secondary rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-medium mb-2">Get Verified</h4>
            <p className="text-xs text-muted-foreground">Receive fact-checked results</p>
          </div>
        </div>
      </div>
    </div>
  );
}
