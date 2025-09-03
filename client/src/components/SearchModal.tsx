import { useState } from "react";
import { Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Article } from "@shared/schema";
import NewsCard from "./NewsCard";

interface SearchModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function SearchModal({ isOpen = false, onClose }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(isOpen);

  const { data: searchResults, isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles/search", searchQuery],
    enabled: searchQuery.length > 2,
    retry: false,
  });

  const handleClose = () => {
    setIsModalOpen(false);
    setSearchQuery("");
    onClose?.();
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Search News</span>
            <button onClick={handleClose} data-testid="button-close-search">
              <X className="h-4 w-4" />
            </button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for news articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
          
          <div className="max-h-96 overflow-y-auto space-y-4">
            {isLoading && searchQuery.length > 2 && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">Searching...</p>
              </div>
            )}
            
            {searchResults && searchResults.length > 0 ? (
              <div className="space-y-4">
                {searchResults.map((article) => (
                  <NewsCard key={article.id} article={article} compact />
                ))}
              </div>
            ) : searchQuery.length > 2 && !isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No articles found for "{searchQuery}"</p>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Start typing to search for news articles...</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
