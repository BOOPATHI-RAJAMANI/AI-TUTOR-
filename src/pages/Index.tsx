import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ModeSelector } from '@/components/ModeSelector';
import { VoiceInput } from '@/components/VoiceInput';
import { BookOpen, MessageCircle, Sparkles, LogIn, LogOut } from 'lucide-react';
import { Mode } from '@/types';
import { generateExplanation, handleDoubt } from '@/lib/ai';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const [mode, setMode] = useState<Mode>('explain');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, logout } = useAuth();

  const handleSubmit = async () => {
    if (!input.trim()) {
      toast({
        title: "Please enter your question",
        description: "Type or speak your question to get started",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      if (mode === 'explain') {
        const steps = await generateExplanation(input);
        const topicId = Date.now().toString();
        
        // Store the topic data in localStorage for now
        const topicData = {
          id: topicId,
          title: input,
          steps: steps.map((step, index) => ({
            id: `${topicId}-${index}`,
            title: `Part ${index + 1}`,
            content: step,
            completed: false,
          })),
          currentStep: 0,
          completed: false,
        };
        
        localStorage.setItem(`topic-${topicId}`, JSON.stringify(topicData));
        navigate(`/roadmap/${topicId}`);
      } else {
        const answer = await handleDoubt(input);
        toast({
          title: "Here's the answer to your doubt:",
          description: answer.substring(0, 100) + "...",
        });
        // For now, just show the answer in a toast
        // Later this could be a dedicated page or modal
      }
    } catch (error) {
      toast({
        title: "Something went wrong",
        description: "Please try again in a moment",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceTranscript = (text: string) => {
    setInput(text);
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <Sparkles className="h-8 w-8 text-primary-foreground" />
            <h1 className="text-4xl font-bold text-primary-foreground">AI Tutor</h1>
          </div>
          <p className="text-lg text-primary-foreground/80">
            Learn anything with personalized explanations and voice guidance
          </p>

          {/* Auth Section */}
          <div className="flex justify-center">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-primary-foreground/70">
                  Welcome, {user.displayName || user.email}
                </span>
                <Button
                  variant="outline"
                  onClick={logout}
                  className="bg-white/10 border-white/30 text-primary-foreground hover:bg-white/20"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/30 text-primary-foreground hover:bg-white/20"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex justify-center">
          <ModeSelector mode={mode} onModeChange={setMode} />
        </div>

        {/* Main Input Card */}
        <Card className="shadow-glow border-white/20 bg-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-primary-foreground">
              {mode === 'explain' ? (
                <>
                  <BookOpen className="h-5 w-5" />
                  <span>What would you like to learn?</span>
                </>
              ) : (
                <>
                  <MessageCircle className="h-5 w-5" />
                  <span>What's your question?</span>
                </>
              )}
            </CardTitle>
            <CardDescription className="text-primary-foreground/70">
              {mode === 'explain' 
                ? "Enter a topic and I'll break it down into easy-to-understand parts"
                : "Ask any question you have and I'll help clear your doubts"
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-2">
              <Textarea
                placeholder={mode === 'explain' 
                  ? "e.g., How does photosynthesis work?" 
                  : "e.g., I don't understand why the sky is blue"
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 resize-none bg-white/90 border-white/30"
                rows={3}
              />
              <VoiceInput onTranscript={handleVoiceTranscript} disabled={isLoading} />
            </div>
            
            <Button 
              variant="hero" 
              size="lg" 
              onClick={handleSubmit}
              disabled={isLoading || !input.trim()}
              className="w-full"
            >
              {isLoading ? (
                "Processing..."
              ) : mode === 'explain' ? (
                "Start Learning"
              ) : (
                "Get Answer"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <BookOpen className="h-6 w-6 text-primary-foreground" />
                <div>
                  <h3 className="font-semibold text-primary-foreground">Step-by-step Learning</h3>
                  <p className="text-sm text-primary-foreground/70">
                    Complex topics broken into digestible parts
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <MessageCircle className="h-6 w-6 text-primary-foreground" />
                <div>
                  <h3 className="font-semibold text-primary-foreground">Voice Interaction</h3>
                  <p className="text-sm text-primary-foreground/70">
                    Ask questions and listen to explanations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;