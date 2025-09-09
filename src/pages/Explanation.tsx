import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VoiceControls } from '@/components/VoiceControls';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { LearningTopic, LearningStep } from '@/types';
import { speechService } from '@/lib/speech';
import { generateDetailedExplanation } from '@/lib/ai';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Explanation = () => {
  const { topicId, stepId } = useParams<{ topicId: string; stepId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [topic, setTopic] = useState<LearningTopic | null>(null);
  const [currentStep, setCurrentStep] = useState<LearningStep | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (topicId && stepId) {
      const storedTopic = localStorage.getItem(`topic-${topicId}`);
      if (storedTopic) {
        const parsedTopic = JSON.parse(storedTopic);
        const step = parsedTopic.steps.find((s: LearningStep) => s.id === stepId);
        
        if (step) {
          setTopic(parsedTopic);
          setCurrentStep(step);
          loadDetailedExplanation(parsedTopic.title, step.content);
        } else {
          navigate('/');
        }
      } else {
        navigate('/');
      }
    }
  }, [topicId, stepId, navigate]);

  useEffect(() => {
    // Stop speech when component unmounts or user navigates away
    return () => {
      speechService.stop();
    };
  }, []);

  const loadDetailedExplanation = async (topicTitle: string, stepContent: string) => {
    setIsLoading(true);
    try {
      const detailed = await generateDetailedExplanation(topicTitle, stepContent);
      setExplanation(detailed);
    } catch (error) {
      setExplanation(stepContent); // Fallback to basic content
    }
    setIsLoading(false);
  };

  const handlePlay = () => {
    if (isPaused) {
      speechService.resume();
      setIsPaused(false);
      setIsPlaying(true);
    } else if (!isPlaying) {
      speechService.speak(explanation, () => {
        setIsPlaying(false);
        setIsPaused(false);
      });
      setIsPlaying(true);
      setIsPaused(false);
    }
  };

  const handlePause = () => {
    speechService.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleComplete = () => {
    if (!topic || !currentStep) return;

    // Mark current step as completed
    const updatedTopic = { ...topic };
    const stepIndex = updatedTopic.steps.findIndex(s => s.id === currentStep.id);
    updatedTopic.steps[stepIndex].completed = true;

    // Move to next step if available
    if (stepIndex < updatedTopic.steps.length - 1) {
      updatedTopic.currentStep = stepIndex + 1;
    } else {
      // All steps completed
      updatedTopic.completed = true;
    }

    // Save updated topic
    localStorage.setItem(`topic-${topicId}`, JSON.stringify(updatedTopic));

    // Stop any playing audio
    speechService.stop();

    // Show completion message
    toast({
      title: "Step completed! 🎉",
      description: stepIndex < updatedTopic.steps.length - 1 
        ? "Moving to the next part..." 
        : "You've completed the entire topic!",
    });

    // Navigate back to roadmap
    navigate(`/roadmap/${topicId}`);
  };

  const handleBack = () => {
    speechService.stop();
    navigate(`/roadmap/${topicId}`);
  };

  if (!topic || !currentStep || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-primary-foreground">Loading explanation...</div>
      </div>
    );
  }

  const stepIndex = topic.steps.findIndex(s => s.id === currentStep.id);

  return (
    <div className="min-h-screen bg-gradient-hero p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="floating" 
            onClick={handleBack}
            className="bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Roadmap
          </Button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold text-primary-foreground">
              Part {stepIndex + 1} of {topic.steps.length}
            </h1>
            <p className="text-primary-foreground/80">
              {topic.title}
            </p>
          </div>
          
          <div className="w-32"></div> {/* Spacer */}
        </div>

        {/* Main Content */}
        <Card className="shadow-glow border-white/20 bg-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-primary-foreground text-center">
              {currentStep.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose prose-lg max-w-none text-primary-foreground/90 leading-relaxed text-lg">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  strong: ({ children }) => (
                    <strong className="font-bold text-accent-foreground bg-accent/20 px-1 rounded">
                      {children}
                    </strong>
                  ),
                  em: ({ children }) => (
                    <em className="italic text-primary-foreground/80">
                      {children}
                    </em>
                  ),
                  p: ({ children }) => (
                    <p className="mb-4 text-primary-foreground/90">
                      {children}
                    </p>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside mb-4 space-y-2">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside mb-4 space-y-2">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="text-primary-foreground/90">
                      {children}
                    </li>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-accent pl-4 italic text-primary-foreground/80 mb-4">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children }) => (
                    <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                      {children}
                    </code>
                  ),
                  pre: ({ children }) => (
                    <pre className="bg-muted p-4 rounded overflow-x-auto mb-4">
                      {children}
                    </pre>
                  ),
                }}
              >
                {explanation}
              </ReactMarkdown>
            </div>

            {/* Voice Controls */}
            <VoiceControls
              isPlaying={isPlaying}
              isPaused={isPaused}
              onPlay={handlePlay}
              onPause={handlePause}
              onStop={handleStop}
            />

            {/* Complete Button */}
            <div className="text-center pt-4">
              <Button 
                variant="success" 
                size="lg"
                onClick={handleComplete}
                className="px-8"
              >
                <CheckCircle className="h-5 w-5" />
                Mark as Complete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Explanation;
