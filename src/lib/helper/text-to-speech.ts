// Text-to-speech utility for queue announcements

export class QueueAnnouncer {
  private speechSynthesis: SpeechSynthesis;
  private speechUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    this.speechSynthesis = window.speechSynthesis;
  }

  /**
   * Add spacing between characters for better pronunciation
   * @param text - The text to add spacing to
   */
  private addSpacingForPronunciation(text: string): string {
    // Add spaces between characters for better pronunciation
    // This helps prevent the voice from extending sounds between characters
    return text.split('').join(' ');
  }

  /**
   * Announce a queue code with voice
   * @param queueCode - The queue code to announce
   * @param prefix - Optional prefix like "Now serving" or "Calling"
   */
  announceQueue(queueCode: string, prefix: string = "Now serving") {
    // Cancel any existing speech
    this.cancelAnnouncement();

    // Add spacing to queue code for better pronunciation
    const spacedQueueCode = this.addSpacingForPronunciation(queueCode);
    
    // Create the announcement text with natural spacing
    const announcement = `${prefix} ${spacedQueueCode}`;

    // Create new utterance
    this.speechUtterance = new SpeechSynthesisUtterance(announcement);
    
    // Configure speech settings for slower, more natural speech
    this.speechUtterance.rate = 0.7; // Slightly faster while maintaining clarity and natural pacing
    this.speechUtterance.pitch = 1.0;
    this.speechUtterance.volume = 1.0;
    
    // Try to set a clear voice (English)
    const voices = this.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => 
      voice.lang.startsWith('en') && voice.name.includes('Google')
    ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];
    
    if (englishVoice) {
      this.speechUtterance.voice = englishVoice;
    }

    // Speak the announcement
    this.speechSynthesis.speak(this.speechUtterance);
  }

  /**
   * Announce a queue code with "Calling" prefix
   * @param queueCode - The queue code to announce
   */
  callQueue(queueCode: string) {
    this.announceQueue(queueCode, "Calling");
  }

  /**
   * Announce a queue code with "Now serving" prefix
   * @param queueCode - The queue code to announce
   */
  serveQueue(queueCode: string) {
    this.announceQueue(queueCode, "Now serving");
  }

  /**
   * Cancel any ongoing announcement
   */
  cancelAnnouncement() {
    if (this.speechSynthesis.speaking) {
      this.speechSynthesis.cancel();
    }
    this.speechUtterance = null;
  }

  /**
   * Check if speech synthesis is supported
   */
  isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  /**
   * Check if currently speaking
   */
  isSpeaking(): boolean {
    return this.speechSynthesis.speaking;
  }
}

// Create a singleton instance
export const queueAnnouncer = new QueueAnnouncer(); 