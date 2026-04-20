import { useState, useEffect } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownProps {
  onProgressChange?: (progress: number) => void;
}

export function Countdown({ onProgressChange }: CountdownProps = {}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetDate = new Date('2026-03-28T00:00:00').getTime();
    const startDate = new Date('2024-12-08T00:00:00').getTime(); // Aproximadamente cuando empezó la cuenta

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });

        // Calculate progress percentage (0-100)
        const totalTime = targetDate - startDate;
        const timeElapsed = now - startDate;
        const progress = Math.min(100, Math.max(0, (timeElapsed / totalTime) * 100));
        
        if (onProgressChange) {
          onProgressChange(progress);
        }
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (onProgressChange) {
          onProgressChange(100);
        }
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [onProgressChange]);

  return (
    <div className="flex gap-3 sm:gap-4 md:gap-6 lg:gap-8 justify-center items-center font-cormorant flex-wrap max-w-2xl mx-auto">
      <div className="flex flex-col items-center min-w-[60px] sm:min-w-[80px]">
        <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#C5A46D] font-light tabular-nums">
          {String(timeLeft.days).padStart(2, '0')}
        </div>
        <div className="text-xs md:text-sm text-[#F4F2EE]/70 uppercase tracking-wider mt-1 md:mt-2">
          Días
        </div>
      </div>
      <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#C5A46D]/50 font-light">:</div>
      <div className="flex flex-col items-center min-w-[60px] sm:min-w-[80px]">
        <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#C5A46D] font-light tabular-nums">
          {String(timeLeft.hours).padStart(2, '0')}
        </div>
        <div className="text-xs md:text-sm text-[#F4F2EE]/70 uppercase tracking-wider mt-1 md:mt-2">
          Horas
        </div>
      </div>
      <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#C5A46D]/50 font-light">:</div>
      <div className="flex flex-col items-center min-w-[60px] sm:min-w-[80px]">
        <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#C5A46D] font-light tabular-nums">
          {String(timeLeft.minutes).padStart(2, '0')}
        </div>
        <div className="text-xs md:text-sm text-[#F4F2EE]/70 uppercase tracking-wider mt-1 md:mt-2">
          Min
        </div>
      </div>
    </div>
  );
}