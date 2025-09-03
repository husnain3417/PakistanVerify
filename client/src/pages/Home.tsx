import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Plus, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Link } from "wouter";
import { Article } from "@shared/schema";
import NewsCard from "@/components/NewsCard";
import StatsCard from "@/components/StatsCard";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: articles, isLoading: articlesLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    retry: false,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const categories = [
    { id: "all", name: "All", slug: "all" },
    { id: "politics", name: "Politics", slug: "politics" },
    { id: "sports", name: "Sports", slug: "sports" },
    { id: "technology", name: "Technology", slug: "technology" },
    { id: "entertainment", name: "Entertainment", slug: "entertainment" },
    { id: "business", name: "Business", slug: "business" },
  ];

  const filteredArticles = articles?.filter(article => 
    activeCategory === "all" || article.categoryId?.toString() === activeCategory
  ) || [];

  const verifiedArticles = filteredArticles.filter(article => article.status === "verified");

  if (articlesLoading || statsLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse bg-muted rounded-xl h-64"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-muted rounded-lg h-24"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section>
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl p-8 mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted News Verification for Pakistan
          </h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl">
            We help you distinguish between authentic journalism and misinformation through our comprehensive fact-checking process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/verified">
              <Button
                size="lg"
                className="bg-verified hover:bg-verified/90 text-verified-foreground"
                data-testid="button-view-verified"
              >
                <CheckCircle className="mr-2 h-5 w-5" />
                View Verified News
              </Button>
            </Link>
            <Link href="/submit">
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                data-testid="button-submit-news"
              >
                <Plus className="mr-2 h-5 w-5" />
                Submit for Verification
              </Button>
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Verified Articles"
            value={stats?.verified || 0}
            className="text-verified"
            testId="stat-verified"
          />
          <StatsCard
            title="Flagged as Fake"
            value={stats?.flagged || 0}
            className="text-flagged"
            testId="stat-flagged"
          />
          <StatsCard
            title="Under Review"
            value={stats?.pending || 0}
            className="text-primary"
            testId="stat-pending"
          />
          <StatsCard
            title="Accuracy Rate"
            value="98.2%"
            className="text-foreground"
            testId="stat-accuracy"
          />
        </div>
      </section>

      {/* Category Filter */}
      <section>
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category.id)}
              className="rounded-full"
              data-testid={`filter-${category.slug}`}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </section>

      {/* Latest Verified News */}
      <section>
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <CheckCircle className="text-verified mr-3 h-6 w-6" />
          Latest Verified News
        </h3>
        
        {verifiedArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {verifiedArticles.slice(0, 6).map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/50 rounded-lg">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No verified articles found</h3>
            <p className="text-muted-foreground mb-4">
              {activeCategory === "all" 
                ? "No verified articles available yet." 
                : `No verified articles in ${categories.find(c => c.id === activeCategory)?.name} category.`}
            </p>
            <Link href="/submit">
              <Button data-testid="button-submit-first-article">
                Submit an article for verification
              </Button>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
