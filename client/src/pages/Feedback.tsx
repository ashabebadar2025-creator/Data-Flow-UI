import { useFeedback, useCreateFeedback, useDeleteFeedback } from "@/hooks/use-feedback";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trash2, MessageSquare, AlertCircle, Lightbulb } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedbackSchema, feedbackTypes } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const feedbackFormSchema = insertFeedbackSchema;
type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export default function FeedbackPage() {
  const { data: feedbacks, isLoading } = useFeedback();
  const createFeedback = useCreateFeedback();
  const deleteFeedback = useDeleteFeedback();
  const { user } = useAuth();
  
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: {
      type: "SUGGESTION",
    }
  });

  const onSubmit = (data: FeedbackFormValues) => {
    createFeedback.mutate(data, {
      onSuccess: () => form.reset()
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "BUG": return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "SUGGESTION": return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      default: return <MessageSquare className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">Community Feedback</h1>
        <p className="text-muted-foreground">Report bugs, suggest features, or leave a review.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Submission Form */}
        <div className="md:col-span-1">
          <Card className="sticky top-24 border-white/10 bg-card/50">
            <CardHeader>
              <CardTitle>Submit Feedback</CardTitle>
              <CardDescription>We value your input!</CardDescription>
            </CardHeader>
            <CardContent>
              {user ? (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select 
                      onValueChange={(val) => form.setValue("type", val as any)}
                      defaultValue="SUGGESTION"
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {feedbackTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {form.watch("type") === "REVIEW" && (
                    <div className="space-y-2">
                      <Label>Rating (1-5)</Label>
                      <Input 
                        type="number" 
                        min={1} max={5}
                        {...form.register("rating", { valueAsNumber: true })} 
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Message</Label>
                    <Textarea 
                      placeholder="Tell us what you think..." 
                      className="min-h-[120px]"
                      {...form.register("message")}
                    />
                    {form.formState.errors.message && (
                      <p className="text-xs text-destructive">{form.formState.errors.message.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" disabled={createFeedback.isPending}>
                    {createFeedback.isPending ? "Submitting..." : "Submit Feedback"}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground mb-4">Please log in to submit feedback.</p>
                  <Button variant="outline" asChild><a href="/login">Log In</a></Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Feedback List */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-xl font-bold mb-4">Recent Feedback</h2>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : feedbacks?.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
              <p className="text-muted-foreground">No feedback yet. Be the first!</p>
            </div>
          ) : (
            feedbacks?.map((item) => (
              <Card key={item.id} className="border-white/5 bg-card/30">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={item.user.profileImageUrl || undefined} />
                        <AvatarFallback>{item.user.firstName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{item.user.firstName} {item.user.lastName}</span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(item.createdAt || new Date()), "MMM d")}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className="flex items-center gap-1">
                      {getIcon(item.type)}
                      {item.type}
                    </Badge>
                  </div>
                  
                  <p className="text-sm leading-relaxed mb-3">{item.message}</p>
                  
                  {item.rating && item.type === "REVIEW" && (
                     <div className="flex items-center gap-1 text-yellow-500 text-xs">
                       {"★".repeat(item.rating)}{"☆".repeat(5-item.rating)}
                     </div>
                  )}

                  {user?.id === item.userId && (
                    <div className="flex justify-end mt-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                        onClick={() => deleteFeedback.mutate(item.id)}
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
