import React, { useState, useEffect } from "react";

interface TimerProps {
  duration: number; // en segundos
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  autoStart?: boolean;
  showLabel?: boolean;
  variant?: "default" | "warning" | "danger";
  size?: "small" | "medium" | "large";
  className?: string;
}

const Timer: React.FC<TimerProps> = ({
  duration,
  onComplete,
  onTick,
  autoStart = true,
  showLabel = true,
  variant = "default",
  size = "medium",
  className = "",
}) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let interval: number;

    if (isRunning && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;

          if (onTick) {
            onTick(newTime);
          }

          if (newTime <= 0) {
            setIsRunning(false);
            if (onComplete) {
              onComplete();
            }
            return 0;
          }

          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, isPaused, timeLeft, onComplete, onTick]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const getProgress = (): number => {
    return ((duration - timeLeft) / duration) * 100;
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "warning":
        return timeLeft <= duration * 0.3 ? "text-warning" : "text-primary";
      case "danger":
        return timeLeft <= duration * 0.2 ? "text-danger" : "text-warning";
      default:
        return "text-primary";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return "text-2xl";
      case "large":
        return "text-6xl";
      default:
        return "text-4xl";
    }
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const reset = () => {
    setTimeLeft(duration);
    setIsRunning(false);
    setIsPaused(false);
  };

  const start = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const stop = () => {
    setIsRunning(false);
    setIsPaused(false);
  };

  return (
    <div className={`timer text-center ${className}`}>
      <div className="timer-display mb-4">
        <div
          className={`font-bold ${getSizeClasses()} ${getVariantClasses()} transition-all duration-300`}
        >
          {formatTime(timeLeft)}
        </div>

        {/* Barra de progreso */}
        <div className="w-full bg-light-gray rounded-full h-2 mt-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000 ease-out"
            style={{ width: `${getProgress()}%` }}
          />
        </div>
      </div>

      {showLabel && (
        <div className="timer-label mb-4">
          <p className="text-lg text-gray-600">
            {isPaused
              ? "⏸️ Pausado"
              : isRunning
              ? "⏱️ Tiempo restante"
              : "⏹️ Detenido"}
          </p>
        </div>
      )}

      {/* Controles */}
      <div className="flex justify-center gap-2">
        {!isRunning ? (
          <button
            onClick={start}
            className="button button-success button-small"
          >
            ▶️ Iniciar
          </button>
        ) : (
          <button
            onClick={togglePause}
            className="button button-warning button-small"
          >
            {isPaused ? "▶️ Reanudar" : "⏸️ Pausar"}
          </button>
        )}

        <button onClick={stop} className="button button-danger button-small">
          ⏹️ Detener
        </button>

        <button onClick={reset} className="button button-outline button-small">
          🔄 Reiniciar
        </button>
      </div>

      {/* Indicadores visuales */}
      {timeLeft <= duration * 0.2 && (
        <div className="mt-4 animate-pulse">
          <Badge variant="danger" size="large">
            ⚠️ ¡Poco tiempo!
          </Badge>
        </div>
      )}

      {timeLeft <= duration * 0.1 && (
        <div className="mt-2 animate-bounce">
          <Badge variant="danger" size="large">
            🚨 ¡Últimos segundos!
          </Badge>
        </div>
      )}
    </div>
  );
};

// Componente Badge simple para el Timer
const Badge: React.FC<{
  variant: string;
  size: string;
  children: React.ReactNode;
}> = ({ variant, size, children }) => (
  <span
    className={`badge badge-${variant} ${
      size === "large" ? "text-base px-4 py-2" : ""
    }`}
  >
    {children}
  </span>
);

export default Timer;
