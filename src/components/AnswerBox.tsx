import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Trash2, Loader2, Volume2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AnswerBoxProps {
  onSubmit: (answer: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const AnswerBox: React.FC<AnswerBoxProps> = ({ onSubmit, isLoading, disabled = false }) => {
  const [answer, setAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [micSupported, setMicSupported] = useState<boolean>(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    // Check SpeechRecognition support across modern web browsers
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      (window as any).mozSpeechRecognition ||
      (window as any).msSpeechRecognition;

    if (!SpeechRecognition) {
      setMicSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMsg(null);
        setStatusMsg('Microphone active. Speak your answer clearly...');
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let currentInterim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            currentInterim += transcript;
          }
        }

        if (finalTranscript) {
          setAnswer((prev) => {
            const cleanPrev = prev.trim();
            const cleanFinal = finalTranscript.trim();
            if (!cleanPrev) return cleanFinal;
            return `${cleanPrev} ${cleanFinal}`;
          });
          setInterimText('');
        } else {
          setInterimText(currentInterim);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error event:', event);
        let message = 'Speech recognition error.';

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          message =
            'Microphone access was denied. Please click the camera/microphone icon in your browser address bar to allow microphone permissions.';
        } else if (event.error === 'no-speech') {
          // No speech is a normal event when the user pauses
          return;
        } else if (event.error === 'network') {
          message =
            'Speech recognition network service error. Please check your internet connection or type your answer.';
        } else if (event.error === 'audio-capture') {
          message = 'No microphone was found on your device. Please ensure a microphone is plugged in.';
        }

        setErrorMsg(message);
        setIsListening(false);
        setStatusMsg(null);
      };

      recognition.onend = () => {
        // If the user didn't explicitly turn it off and it was continuous, keep state synced
        if (isListeningRef.current) {
          try {
            // Auto restart if still marked as listening (browsers stop speech recognition after silence)
            recognition.start();
          } catch {
            setIsListening(false);
            setStatusMsg(null);
          }
        } else {
          setIsListening(false);
          setStatusMsg(null);
        }
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.error('Failed to initialize SpeechRecognition:', e);
      setMicSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          isListeningRef.current = false;
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const toggleListening = async () => {
    setErrorMsg(null);
    setStatusMsg(null);

    // If speech recognition is not supported in the current environment
    if (!recognitionRef.current) {
      setErrorMsg(
        'Speech recognition is not supported in this browser. Please use Google Chrome, Edge, or type your answer directly.'
      );
      return;
    }

    if (isListening) {
      try {
        isListeningRef.current = false;
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping speech recognition:', err);
      }
      setIsListening(false);
      setStatusMsg(null);
      setInterimText('');
    } else {
      // First, check/request navigator media devices microphone permission to prompt browser if needed
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Release the test stream immediately
            stream.getTracks().forEach((track) => track.stop());
          } catch (permErr: any) {
            console.warn('getUserMedia permission error:', permErr);
            if (permErr.name === 'NotAllowedError' || permErr.name === 'PermissionDeniedError') {
              setErrorMsg(
                'Microphone permission was blocked. Please click the lock/settings icon in your browser URL bar to allow microphone access, then click the Mic button again.'
              );
              return;
            }
          }
        }

        isListeningRef.current = true;
        recognitionRef.current.start();
        setIsListening(true);
        setStatusMsg('Listening... Start speaking your technical response.');
      } catch (err: any) {
        console.error('Speech recognition start failed:', err);
        // If already started
        if (err.message && err.message.includes('already started')) {
          setIsListening(true);
        } else {
          setErrorMsg(
            'Unable to start voice input. Please ensure microphone permissions are granted in your browser settings.'
          );
          setIsListening(false);
          isListeningRef.current = false;
        }
      }
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (disabled || isLoading) return;

    const fullAnswer = (answer + (interimText ? ` ${interimText}` : '')).trim();

    if (!fullAnswer || fullAnswer.length < 5) {
      setErrorMsg('Please provide a more complete answer before submitting (at least 5 characters).');
      textareaRef.current?.focus();
      return;
    }

    setErrorMsg(null);
    setStatusMsg(null);

    if (isListening && recognitionRef.current) {
      try {
        isListeningRef.current = false;
        recognitionRef.current.stop();
      } catch {
        // Safe ignore
      }
      setIsListening(false);
    }

    onSubmit(fullAnswer);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const charCount = answer.length;

  return (
    <div id="answer-box-container" className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
        {/* Textarea Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Your Technical Response</span>
            {isListening && (
              <span className="flex items-center space-x-1.5 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-red-600"></span>
                <span>LIVE RECORDING</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-3 text-slate-500">
            <span>{wordCount} words</span>
            <span className="text-slate-300">|</span>
            <span>{charCount} chars</span>
          </div>
        </div>

        {/* Text Area */}
        <div className="relative p-4">
          <textarea
            id="candidate-answer-input"
            ref={textareaRef}
            rows={6}
            disabled={disabled || isLoading}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer here or click 'Voice Input' below to speak your response... (Include concepts, code examples, trade-offs, and architecture)."
            className="w-full resize-y border-0 bg-transparent p-0 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {/* Real-time speech transcription preview */}
          {interimText && (
            <div className="mt-2 flex items-center space-x-1.5 rounded-lg bg-indigo-50/80 p-2.5 text-xs text-indigo-900 italic border border-indigo-100">
              <Volume2 className="h-3.5 w-3.5 text-indigo-600 animate-bounce flex-shrink-0" />
              <span>Transcribing: "{interimText}"</span>
            </div>
          )}
        </div>

        {/* Toolbar & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 p-3">
          <div className="flex items-center space-x-2">
            <button
              id="answer-mic-btn"
              type="button"
              onClick={toggleListening}
              disabled={disabled || isLoading}
              className={`flex items-center space-x-2 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-sm transition ${
                isListening
                  ? 'border-red-400 bg-red-600 text-white shadow-red-200 animate-pulse'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600'
              }`}
              title={
                !micSupported
                  ? 'Voice input not supported in this browser'
                  : isListening
                  ? 'Click to stop recording'
                  : 'Click to speak your answer with microphone'
              }
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>Stop Speaking</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 text-indigo-600" />
                  <span>Voice Input (Mic)</span>
                </>
              )}
            </button>

            {answer && !disabled && !isLoading && (
              <button
                id="answer-clear-btn"
                type="button"
                onClick={() => {
                  setAnswer('');
                  setInterimText('');
                }}
                className="flex items-center space-x-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                title="Clear text"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <span className="hidden text-xs text-slate-400 sm:inline">
              Press <kbd className="rounded border bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">Ctrl + Enter</kbd>
            </span>

            <button
              id="submit-answer-btn"
              type="button"
              onClick={() => handleSubmit()}
              disabled={disabled || isLoading || (!answer.trim() && !interimText.trim())}
              className="flex items-center space-x-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Evaluating Answer...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit Answer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live Status notification when recording */}
      {statusMsg && (
        <div className="flex items-center space-x-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs font-medium text-indigo-900">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-indigo-600"></span>
          </span>
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Error Message banner with troubleshooting instructions */}
      {errorMsg && (
        <div className="flex items-start space-x-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
          <div className="flex-1">
            <p>{errorMsg}</p>
            <p className="mt-1 text-[11px] text-red-600">
              Tip: If you're inside an embedded preview iframe, you can also open the app in a new tab or type your answer directly in the box.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-700 hover:text-red-900 font-bold"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
};

