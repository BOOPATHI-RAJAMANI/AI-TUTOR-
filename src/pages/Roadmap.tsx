import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RoadmapBubble } from '@/components/RoadmapBubble';
import { ArrowLeft, Home } from 'lucide-react';
import { LearningTopic } from '@/types';

const Roadmap = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<LearningTopic | null>(null);

  useEffect(() => {
    if (topicId) {
      const storedTopic = localStorage.getItem(`topic-${topicId}`);
      if (storedTopic) {
        setTopic(JSON.parse(storedTopic));
      } else {
        navigate('/');
      }
    }
  }, [topicId, navigate]);

  const handleStepClick = (stepIndex: number) => {
    if (!topic) return;
    
    const step = topic.steps[stepIndex];
    const canAccess = step.completed || stepIndex === topic.currentStep || stepIndex === 0;
    
    if (canAccess) {
      navigate(`/explanation/${topicId}/${step.id}`);
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  if (!topic) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-primary-foreground">Loading...</div>
      </div>
    );
  }

  const completedSteps = topic.steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / topic.steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-hero p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="floating" 
            onClick={handleBackToHome}
            className="bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground hover:bg-white/20"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary-foreground mb-2">
              Learning Roadmap
            </h1>
            <p className="text-primary-foreground/80">
              {completedSteps} of {topic.steps.length} parts completed
            </p>
          </div>
          
          <div className="w-24"></div> {/* Spacer for center alignment */}
        </div>

        {/* Topic Card */}
        <Card className="shadow-glow border-white/20 bg-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-primary-foreground text-center">
              {topic.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-white/20 rounded-full h-3 mb-4">
              <div 
                className="bg-gradient-accent h-3 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-center text-primary-foreground/80">
              Progress: {Math.round(progressPercentage)}%
            </p>
          </CardContent>
        </Card>

        {/* Roadmap */}
        <div className="relative flex flex-col items-center space-y-12">
          {topic.steps.map((step, index) => (
            <div key={step.id} className="relative">
              <RoadmapBubble
                step={step}
                isActive={index === topic.currentStep}
                isNext={index === topic.currentStep + 1}
                onClick={() => handleStepClick(index)}
              />
              
              {/* Curved connection line */}
              {index < topic.steps.length - 1 && (
                <div className="absolute top-20 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                  <svg 
                    width="4" 
                    height="48" 
                    viewBox="0 0 4 48" 
                    className="text-primary/40"
                  >
                    <defs>
                      <linearGradient id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" className="stop-color-primary/60" />
                        <stop offset="50%" className="stop-color-accent/80" />
                        <stop offset="100%" className="stop-color-primary/60" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M2 0 Q6 12 2 24 Q-2 36 2 48"
                      stroke={`url(#gradient-${index})`}
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      className="drop-shadow-sm"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Completion Message */}
        {topic.completed && (
          <Card className="shadow-glow border-success/20 bg-success/10 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-bold text-success-foreground mb-2">
                🎉 Congratulations!
              </h3>
              <p className="text-success-foreground/80 mb-4">
                You've completed all parts of "{topic.title}"
              </p>
              <Button variant="success" onClick={handleBackToHome}>
                Learn Something New
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Roadmap;