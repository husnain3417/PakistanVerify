import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Filter, SortAsc } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Article } from "@shared/schema";
import NewsCard from "@/components/NewsCard";

export default function VerifiedNews() {
  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles", "verified"],
    retry: false,
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const verifiedArticles = articles?.filter(article => article.status === "verified") || [];

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse bg-muted rounded-lg h-32"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(6)].map((_, i) => (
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
          <CheckCircle className="text-verified mr-3 h-8 w-8" />
          Verified News
        </h2>
        <div className="flex items-center space-x-4">
          <Select defaultValue="date">
            <SelectTrigger className="w-40" data-testid="select-sort">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Sort by Date</SelectItem>
              <SelectItem value="relevance">Sort by Relevance</SelectItem>
              <SelectItem value="source">Sort by Source</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Verification Info */}
      <div className="bg-verified/10 border border-verified/20 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-verified mb-2">Verification Process</h3>
        <p className="text-muted-foreground mb-4">
          All articles marked as "Verified" have undergone our comprehensive fact-checking process including source verification, cross-referencing, and expert review.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-verified" data-testid="verification-accuracy">
              {stats ? "98.2%" : "Loading..."}
            </div>
            <div className="text-sm text-muted-foreground">Accuracy Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-verified" data-testid="verification-time">
              24hrs
            </div>
            <div className="text-sm text-muted-foreground">Avg. Verification Time</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-verified" data-testid="total-verified">
              {stats?.verified || 0}
            </div>
            <div className="text-sm text-muted-foreground">Total Verified</div>
          </div>
        </div>
      </div>

      {/* Verified Articles Grid */}
      {verifiedArticles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="verified-articles-grid">
          {verifiedArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-muted/50 rounded-lg">
          <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No verified articles yet</h3>
          <p className="text-muted-foreground">
            Verified articles will appear here once our fact-checking team reviews submissions.
          </p>
        </div>
      )}
    </div>
  );
}
