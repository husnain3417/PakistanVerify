import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NotebookPen, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SubmitNews() {
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    category: "",
    submissionReason: "",
    priority: "medium",
    additionalInfo: "",
    submitterName: "",
    submitterEmail: "",
    termsAccepted: false,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("POST", "/api/articles", {
        title: data.title,
        url: data.url,
        submissionReason: data.submissionReason,
        priority: data.priority,
        additionalInfo: data.additionalInfo,
        submitterName: data.submitterName,
        submitterEmail: data.submitterEmail,
        status: "pending",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your article has been submitted for verification.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setFormData({
        title: "",
        url: "",
        category: "",
        submissionReason: "",
        priority: "medium",
        additionalInfo: "",
        submitterName: "",
        submitterEmail: "",
        termsAccepted: false,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You need to be logged in to submit articles.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit article. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate(formData);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Submit News for Verification</h2>
        <p className="text-muted-foreground">
          Help us maintain a reliable news ecosystem by submitting articles for fact-checking.
        </p>
      </div>

      {/* Submission Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Article Title */}
            <div>
              <Label htmlFor="title">Article Title</Label>
              <Input
                id="title"
                placeholder="Enter the article title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
                data-testid="input-title"
              />
            </div>

            {/* News URL */}
            <div>
              <Label htmlFor="url">News Article URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com/news-article"
                value={formData.url}
                onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                required
                data-testid="input-url"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Paste the complete URL of the news article you want verified
              </p>
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="politics">Politics</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="entertainment">Entertainment</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reason for Verification */}
            <div>
              <Label htmlFor="reason">Why should this be verified?</Label>
              <Textarea
                id="reason"
                rows={4}
                placeholder="Describe why you think this article needs fact-checking..."
                value={formData.submissionReason}
                onChange={(e) => setFormData(prev => ({ ...prev, submissionReason: e.target.value }))}
                required
                data-testid="textarea-reason"
              />
            </div>

            {/* Priority Level */}
            <div>
              <Label>Priority Level</Label>
              <RadioGroup
                value={formData.priority}
                onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
                className="grid grid-cols-3 gap-4 mt-2"
              >
                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="low" id="low" data-testid="radio-priority-low" />
                  <Label htmlFor="low" className="cursor-pointer">
                    <div className="font-medium">Low</div>
                    <div className="text-xs text-muted-foreground">Standard review</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="medium" id="medium" data-testid="radio-priority-medium" />
                  <Label htmlFor="medium" className="cursor-pointer">
                    <div className="font-medium">Medium</div>
                    <div className="text-xs text-muted-foreground">Faster review</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="high" id="high" data-testid="radio-priority-high" />
                  <Label htmlFor="high" className="cursor-pointer">
                    <div className="font-medium">High</div>
                    <div className="text-xs text-muted-foreground">Urgent review</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Additional Information */}
            <div>
              <Label htmlFor="additional">Additional Information (Optional)</Label>
              <Textarea
                id="additional"
                rows={3}
                placeholder="Any additional context, sources, or information that might help our verification process..."
                value={formData.additionalInfo}
                onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                data-testid="textarea-additional"
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Your Name (Optional)</Label>
                <Input
                  id="name"
                  placeholder="Your full name"
                  value={formData.submitterName}
                  onChange={(e) => setFormData(prev => ({ ...prev, submitterName: e.target.value }))}
                  data-testid="input-name"
                />
              </div>
              <div>
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.submitterEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, submitterEmail: e.target.value }))}
                  data-testid="input-email"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  To receive updates on verification status
                </p>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start space-x-2">
              <Checkbox
                id="terms"
                checked={formData.termsAccepted}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, termsAccepted: checked as boolean }))}
                data-testid="checkbox-terms"
              />
              <Label htmlFor="terms" className="text-sm text-muted-foreground">
                I understand that submissions are reviewed by our fact-checking team and that I should not submit duplicate or spam content. By submitting, I agree to our Terms of Service and Privacy Policy.
              </Label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitMutation.isPending || !formData.termsAccepted}
              data-testid="button-submit-article"
            >
              {submitMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <NotebookPen className="mr-2 h-4 w-4" />
                  Submit for Verification
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Verification Process Info */}
      <div className="bg-muted/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">How Our Verification Process Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { step: "1", title: "Submission", desc: "You submit the news article" },
            { step: "2", title: "Review", desc: "Our team analyzes the content" },
            { step: "3", title: "Verification", desc: "Facts are checked and verified" },
            { step: "4", title: "Publication", desc: "Results are published" },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-2 font-medium">
                {item.step}
              </div>
              <h4 className="font-medium mb-1">{item.title}</h4>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
