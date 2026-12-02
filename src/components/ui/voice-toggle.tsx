"use client";

import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Play } from "lucide-react";
import { useState, useEffect } from "react";
import { queueAnnouncer } from "@/lib/helper/text-to-speech";

interface VoiceToggleProps {
  className?: string;
}

export function VoiceToggle({ className }: VoiceToggleProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setIsSupported(queueAnnouncer.isSupported());
  }, []);

  const handleTestVoice = () => {
    if (isSupported) {
      setIsSpeaking(true);
      queueAnnouncer.announceQueue("TEST-001", "Testing voice system");
      
      // Reset speaking state after announcement
      setTimeout(() => {
        setIsSpeaking(false);
      }, 3000);
    }
  };

  if (!isSupported) {
    return (
      <div className={`flex items-center gap-2 text-sm text-muted-foreground ${className}`}>
        <VolumeX className="h-4 w-4" />
        <span>Voice calling not supported</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Volume2 className="h-4 w-4 text-green-600" />
      <span className="text-sm text-green-600 font-medium">Voice calling enabled</span>
      <Button
        variant="outline"
        size="sm"
        onClick={handleTestVoice}
        disabled={isSpeaking}
        className="ml-2"
      >
        <Play className="h-3 w-3 mr-1" />
        {isSpeaking ? "Testing..." : "Test Voice"}
      </Button>
    </div>
  );
} 