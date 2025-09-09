import { Button } from '@/components/ui/button';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { LearningStep } from '@/types';

interface RoadmapBubbleProps {
  step: LearningStep;
  isActive: boolean;
  isNext: boolean;
  onClick: () => void;
}

export function RoadmapBubble({ step, isActive, isNext, onClick }: RoadmapBubbleProps) {
  return (
    <div className="relative flex items-center justify-center">
      {isActive && (
        <div className="absolute -left-16 flex items-center justify-center">
          <ArrowRight className="h-8 w-8 text-accent animate-pulse drop-shadow-lg" />
        </div>
      )}
      
      <div
        onClick={onClick}
        className={`
          relative w-72 h-20 rounded-full cursor-pointer transition-all duration-300 transform
          ${step.completed 
            ? 'bg-gradient-to-r from-emerald-400 to-emerald-600 shadow-emerald-300/50 hover:shadow-emerald-400/60 hover:scale-105' 
            : isActive 
            ? 'bg-gradient-to-r from-blue-400 to-blue-600 shadow-blue-300/50 hover:shadow-blue-400/60 hover:scale-105' 
            : isNext
            ? 'bg-gradient-to-r from-purple-300 to-purple-500 shadow-purple-200/40 hover:shadow-purple-300/50 hover:scale-102'
            : 'bg-gradient-to-r from-slate-200 to-slate-300 shadow-slate-200/30'
          }
          ${isNext && !step.completed ? 'ring-2 ring-accent ring-offset-2 ring-offset-background' : ''}
          shadow-lg backdrop-blur-sm border border-white/20
          ${!step.completed && !isActive && !isNext ? 'opacity-60 cursor-not-allowed' : ''}
        `}
        style={{
          filter: step.completed || isActive || isNext ? 'none' : 'grayscale(50%)'
        }}
      >
        <div className="absolute inset-0 rounded-full bg-white/10 backdrop-blur-sm" />
        <div className="relative h-full flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center
              ${step.completed ? 'bg-white/20' : isActive ? 'bg-white/20' : 'bg-white/10'}
            `}>
              {step.completed ? (
                <CheckCircle className="h-6 w-6 text-white" />
              ) : (
                <Circle className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-white text-sm leading-tight drop-shadow-sm">
                {step.title}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}