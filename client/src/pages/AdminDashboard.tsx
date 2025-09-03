import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, CheckCircle, TriangleAlert, Users, Check, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Article, User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import StatsCard from "@/components/StatsCard";

export default function AdminDashboard() {
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect if not admin/moderator
  useEffect(() => {
    if (!authLoading && user && !["admin", "moderator"].includes(user.role || "")) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin dashboard.",
        variant: "destructive",
      });
      window.location.href = "/";
    }
  }, [user, authLoading, toast]);

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  const { data: pendingArticles, isLoading: pendingLoading } = useQuery<Article[]>({
    queryKey: ["/api/admin/pending"],
    retry: false,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<Array<User & { submissionCount: number; lastActive: Date | null }>>({
    queryKey: ["/api/admin/users"],
    retry: false,
    enabled: user?.role === "admin",
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: number; status: string; notes?: string }) => {
      await apiRequest("PATCH", `/api/admin/articles/${id}`, {
        status,
        verificationNotes: notes,
        factCheckSummary: notes,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Article review completed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Your session has expired. Please log in again.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to review article. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleReview = (articleId: number, status: "verified" | "flagged") => {
    const notes = reviewNotes[articleId] || "";
    reviewMutation.mutate({ id: articleId, status, notes });
    setReviewNotes(prev => ({ ...prev, [articleId]: "" }));
  };

  if (authLoading || statsLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse bg-muted rounded-lg h-24"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-muted rounded-lg h-24"></div>
          ))}
        </div>
      </div>
    );
  }

  // Show access denied if not admin/moderator
  if (!user || !["admin", "moderator"].includes(user.role || "")) {
    return (
      <div className="text-center py-12">
        <TriangleAlert className="h-12 w-12 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You don't have permission to access this area.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-4">Admin Dashboard</h2>
        <p className="text-muted-foreground">
          Manage content verification, user accounts, and platform analytics.
        </p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Pending Reviews"
          value={adminStats?.pendingReviews || 0}
          icon={<Clock className="h-6 w-6 text-flagged" />}
          testId="admin-stat-pending"
        />
        <StatsCard
          title="Verified Today"
          value={adminStats?.verifiedToday || 0}
          icon={<CheckCircle className="h-6 w-6 text-verified" />}
          testId="admin-stat-verified-today"
        />
        <StatsCard
          title="Flagged Today"
          value={adminStats?.flaggedToday || 0}
          icon={<TriangleAlert className="h-6 w-6 text-destructive" />}
          testId="admin-stat-flagged-today"
        />
        <StatsCard
          title="Active Users"
          value={adminStats?.activeUsers || 0}
          icon={<Users className="h-6 w-6 text-primary" />}
          testId="admin-stat-active-users"
        />
      </div>

      {/* Admin Tabs */}
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" data-testid="tab-pending">Pending Reviews</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users" disabled={user.role !== "admin"}>
            User Management
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
        </TabsList>

        {/* Pending Reviews */}
        <TabsContent value="pending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Articles Awaiting Review</CardTitle>
              <p className="text-sm text-muted-foreground">
                Review and verify submitted news articles
              </p>
            </CardHeader>
            <CardContent>
              {pendingLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-muted rounded-lg h-32"></div>
                  ))}
                </div>
              ) : pendingArticles && pendingArticles.length > 0 ? (
                <div className="space-y-6">
                  {pendingArticles.map((article) => (
                    <div key={article.id} className="border border-border rounded-lg p-6" data-testid={`pending-article-${article.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant="outline" className="bg-blue-100 text-blue-800">
                              Category
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={
                                article.priority === "high" ? "bg-red-100 text-red-800" :
                                article.priority === "medium" ? "bg-orange-100 text-orange-800" :
                                "bg-green-100 text-green-800"
                              }
                            >
                              {article.priority} Priority
                            </Badge>
                          </div>
                          <h4 className="font-semibold mb-2" data-testid={`title-pending-${article.id}`}>
                            {article.title}
                          </h4>
                          <p className="text-sm text-muted-foreground mb-2">
                            URL: <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{article.url}</a>
                          </p>
                          <p className="text-sm text-muted-foreground mb-3">
                            Submitted by: {article.submitterName || "Anonymous"} • {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true })}
                          </p>
                          {article.submissionReason && (
                            <p className="text-sm mb-4">
                              <strong>Reason:</strong> {article.submissionReason}
                            </p>
                          )}
                          
                          {/* Review Notes */}
                          <div className="mt-4">
                            <Textarea
                              placeholder="Add verification notes or fact-check summary..."
                              value={reviewNotes[article.id] || ""}
                              onChange={(e) => setReviewNotes(prev => ({ ...prev, [article.id]: e.target.value }))}
                              rows={3}
                              data-testid={`textarea-notes-${article.id}`}
                            />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => handleReview(article.id, "verified")}
                            disabled={reviewMutation.isPending}
                            className="bg-verified hover:bg-verified/90 text-verified-foreground"
                            data-testid={`button-verify-${article.id}`}
                          >
                            <Check className="mr-1 h-4 w-4" />
                            Verify
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleReview(article.id, "flagged")}
                            disabled={reviewMutation.isPending}
                            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                            data-testid={`button-flag-${article.id}`}
                          >
                            <X className="mr-1 h-4 w-4" />
                            Flag
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            data-testid={`button-info-${article.id}`}
                          >
                            <Info className="mr-1 h-4 w-4" />
                            More Info
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No pending reviews</h3>
                  <p className="text-muted-foreground">
                    All submitted articles have been reviewed. Great work!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Manage user accounts and permissions
                  </p>
                </div>
                <Button data-testid="button-add-user">
                  <Users className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-muted rounded-lg h-16"></div>
                  ))}
                </div>
              ) : usersData && usersData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">User</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Role</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Submissions</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Last Active</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersData.map((userData) => (
                        <tr key={userData.id} className="border-b border-border" data-testid={`user-row-${userData.id}`}>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              {userData.profileImageUrl ? (
                                <img
                                  src={userData.profileImageUrl}
                                  alt="Profile"
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                                  {userData.firstName?.[0] || userData.email?.[0] || "U"}
                                </div>
                              )}
                              <div>
                                <div className="font-medium" data-testid={`user-name-${userData.id}`}>
                                  {userData.firstName && userData.lastName 
                                    ? `${userData.firstName} ${userData.lastName}`
                                    : userData.email?.split('@')[0] || "Unknown User"}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {userData.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge 
                              variant="outline"
                              className={
                                userData.role === "admin" ? "bg-red-100 text-red-800" :
                                userData.role === "moderator" ? "bg-blue-100 text-blue-800" :
                                "bg-gray-100 text-gray-800"
                              }
                              data-testid={`user-role-${userData.id}`}
                            >
                              {userData.role || "user"}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground" data-testid={`user-submissions-${userData.id}`}>
                            {userData.submissionCount}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground" data-testid={`user-last-active-${userData.id}`}>
                            {userData.lastActive ? formatDistanceToNow(new Date(userData.lastActive), { addSuffix: true }) : "Never"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm" data-testid={`button-edit-user-${userData.id}`}>
                                Edit
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive" data-testid={`button-suspend-user-${userData.id}`}>
                                Suspend
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No users found</h3>
                  <p className="text-muted-foreground">User management data will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Verification Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground">Chart: Verification trends over time</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Content Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground">Chart: Distribution by category</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Verification Review Time (hours)
                </label>
                <input
                  type="number"
                  defaultValue={24}
                  className="w-32 px-3 py-2 bg-background border border-border rounded-lg"
                  data-testid="input-review-time"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Auto-Flag Keywords
                </label>
                <Textarea
                  rows={3}
                  placeholder="Enter keywords that automatically flag content for review..."
                  data-testid="textarea-auto-flag-keywords"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="email-notifications" defaultChecked />
                <label htmlFor="email-notifications" className="text-sm">
                  Send email notifications for high-priority submissions
                </label>
              </div>
              <Button data-testid="button-save-settings">Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
