import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Sparkles,
  Clock,
  ClipboardList,
  Brain,
  Zap,
  CheckCircle2,
  Volume2,
  Mic,
  MicOff,
  Video,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

type InterviewState = 'idle' | 'running' | 'completed';

interface TemplateQuestion {
  id: string;
  text: string;
  expectedKeywords: string[];
  timeLimitSec: number;
}

interface InterviewTemplate {
  templateId: string;
  title: string;
  description?: string;
  language: string;
  questions: TemplateQuestion[];
}

interface BackendReport {
  scores: {
    overall: number;
    content: number;
    proctoring: number;
  };
  flagged: boolean;
  summary: string;
}

interface CompetencyScore {
  name: string;
  score: number;
  verdict: 'Strong' | 'Good' | 'Improve';
}

interface InterviewReport {
  candidate: string;
  overallScore: number;
  summary: string;
  decision: 'Advance' | 'Re-evaluate';
  strengths: string[];
  improvements: string[];
  nextSteps: string[];
  competencies: CompetencyScore[];
}

const INTERVIEW_API_URL = import.meta.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5050';
const TEMPLATE_ID = 'sde-entry-1';
const timelineSteps = ['Template ready', 'Session live', 'Answer recording', 'Submitting', 'Report ready'];

const verdictFromScore = (score: number): CompetencyScore['verdict'] => {
  if (score >= 80) return 'Strong';
  if (score >= 65) return 'Good';
  return 'Improve';
};

const buildNarrativeReport = (template: InterviewTemplate | null, backend: BackendReport): InterviewReport => {
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (backend.scores.content >= 70) {
    strengths.push('Great coverage of expected keywords across prompts.');
  } else {
    improvements.push('Mention more of the requested keywords per question.');
  }

  if (backend.scores.proctoring >= 85) {
    strengths.push('Clean proctoring signal with minimal distractions.');
  } else {
    improvements.push('Avoid background movement / phones to protect the score.');
  }

  if (backend.flagged) {
    improvements.push('Resolve flagged alerts before the next round.');
  }

  if (!strengths.length) strengths.push('Clear structure and confident delivery.');
  if (!improvements.length) improvements.push('Add quantitative validation when discussing impact.');

  const competencies: CompetencyScore[] = [
    { name: 'Content Depth', score: backend.scores.content, verdict: verdictFromScore(backend.scores.content) },
    { name: 'Proctoring Hygiene', score: backend.scores.proctoring, verdict: verdictFromScore(backend.scores.proctoring) },
    { name: 'Overall Readiness', score: backend.scores.overall, verdict: verdictFromScore(backend.scores.overall) },
  ];

  const nextSteps = backend.flagged
    ? ['Redo a short run to clear the alerts.', 'Share the clean packet with your recruiter.']
    : ['Advance to the next loop with the hiring manager.', 'Share this report for calibration.'];

  return {
    candidate: template?.title || 'Candidate',
    overallScore: backend.scores.overall,
    summary: backend.summary,
    decision: backend.scores.overall >= 75 && !backend.flagged ? 'Advance' : 'Re-evaluate',
    strengths,
    improvements,
    nextSteps,
    competencies,
  };
};

export function Interview() {
  const { toast } = useToast();
  const [template, setTemplate] = useState<InterviewTemplate | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [interviewState, setInterviewState] = useState<InterviewState>('idle');
  const [currentStep, setCurrentStep] = useState(-1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [transcripts, setTranscripts] = useState<Record<string, string[]>>({});
  const [backendReport, setBackendReport] = useState<BackendReport | null>(null);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [lastAlert, setLastAlert] = useState<string | null>(null);
  const [sttSupported, setSttSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameIntervalRef = useRef<number>();
  const recognitionRef = useRef<any>(null);

  const questions = template?.questions ?? [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const answered = useMemo(
    () => questions.filter((q) => (transcripts[q.id]?.length ?? 0) > 0).length,
    [questions, transcripts],
  );

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const { data } = await axios.get<InterviewTemplate>(`${INTERVIEW_API_URL}/api/templates/${TEMPLATE_ID}`);
        setTemplate(data);
        setCurrentStep(0);
      } catch (error) {
        toast({
          title: 'Cannot load interview template',
          description: 'Confirm the FastAPI backend is running on the configured URL.',
          variant: 'destructive',
        });
      }
    };
    loadTemplate();
  }, [toast]);

  useEffect(() => {
    const SpeechCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSttSupported(!!SpeechCtor);
    setTtsSupported('speechSynthesis' in window);
  }, []);

  const stopCamera = useCallback(() => {
    if (frameIntervalRef.current) {
      window.clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = undefined;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const captureFrame = useCallback(async () => {
    if (!sessionId || !videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) return;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    try {
      const imageBase64 = canvas.toDataURL('image/jpeg', 0.6);
      const { data } = await axios.post<{ alert?: string }>(`${INTERVIEW_API_URL}/api/interview/frame`, {
        sessionId,
        imageBase64,
      });
      if (data.alert) {
        setLastAlert(data.alert);
        toast({
          title: 'Proctoring alert',
          description: data.alert.replace('_', ' ').toLowerCase(),
          variant: 'destructive',
        });
      }
    } catch {
      // ignore frame errors to avoid console noise
    }
  }, [sessionId, toast]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
      frameIntervalRef.current = window.setInterval(() => {
        captureFrame();
      }, 4000);
    } catch {
      toast({
        title: 'Camera access denied',
        description: 'Allow webcam permissions to enable proctoring.',
        variant: 'destructive',
      });
    }
  }, [captureFrame, toast]);

  useEffect(
    () => () => {
      stopCamera();
      recognitionRef.current?.stop();
    },
    [stopCamera],
  );

  const speakQuestion = useCallback(() => {
    if (!ttsSupported || !currentQuestion) return;
    const utterance = new SpeechSynthesisUtterance(currentQuestion.text);
    utterance.lang = template?.language || 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, [currentQuestion, template?.language, ttsSupported]);

  const sendTranscript = useCallback(
    async (questionId: string, text: string) => {
      if (!sessionId || !questionId) return;
      try {
        await axios.post(`${INTERVIEW_API_URL}/api/interview/transcript`, {
          sessionId,
          questionId,
          text,
          startMs: Date.now(),
          endMs: Date.now(),
        });
      } catch {
        toast({
          title: 'Transcript failed',
          description: 'Check network connectivity and retry.',
          variant: 'destructive',
        });
      }
    },
    [sessionId, toast],
  );

  const handleStartAnswer = () => {
    if (!sttSupported) {
      toast({
        title: 'Speech recognition not available',
        description: 'Use Chrome on desktop or type answers manually.',
      });
      return;
    }
    if (!currentQuestion) return;
    const questionId = currentQuestion.id;
    if (!recognitionRef.current) {
      const SpeechCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechCtor();
      recognition.lang = template?.language || 'en-IN';
      recognition.interimResults = false;
      recognition.continuous = true;
      recognitionRef.current = recognition;
    }
    const recognition = recognitionRef.current;
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join(' ')
        .trim();
      if (!transcript) return;
      setTranscripts((prev) => {
        const existing = prev[questionId] || [];
        return {
          ...prev,
          [questionId]: [...existing, transcript],
        };
      });
      sendTranscript(questionId, transcript);
    };
    recognition.onerror = () => {
      setIsRecording(false);
      toast({
        title: 'Speech recognition error',
        description: 'Restart the answer or switch to text.',
        variant: 'destructive',
      });
    };
    recognition.onend = () => setIsRecording(false);
    if (isRecording) return;
    try {
      recognition.start();
      setIsRecording(true);
      setCurrentStep(2);
    } catch {
      // ignore double starts
    }
  };

  const handleStopAnswer = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const handleStartInterview = async () => {
    if (!template) {
      toast({ title: 'Template not ready yet' });
      return;
    }
    setInterviewState('running');
    setCurrentStep(1);
    setTranscripts({});
    setCurrentQuestionIndex(0);
    setBackendReport(null);
    setReport(null);
    setLastAlert(null);

    try {
      const { data } = await axios.post<{ sessionId: string; question: TemplateQuestion }>(
        `${INTERVIEW_API_URL}/api/interview/start`,
        {
          templateId: template.templateId,
          language: template.language,
        },
      );
      setSessionId(data.sessionId);
      await startCamera();
      if (ttsSupported) speakQuestion();
    } catch {
      setInterviewState('idle');
      toast({
        title: 'Unable to start session',
        description: 'Is the FastAPI backend running on the configured URL?',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (interviewState !== 'running') return;
    if (!ttsSupported || !currentQuestion) return;
    speakQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, interviewState, ttsSupported]);

  const handleNextQuestion = () => {
    if (!template || currentQuestionIndex >= totalQuestions - 1) return;
    handleStopAnswer();
    setCurrentQuestionIndex((idx) => idx + 1);
  };

  const handleFinishInterview = async () => {
    if (!sessionId) return;
    handleStopAnswer();
    setIsSubmitting(true);
    setCurrentStep(3);
    try {
      const { data } = await axios.post<{ ok: boolean; report: BackendReport }>(`${INTERVIEW_API_URL}/api/interview/finish`, {
        sessionId,
      });
      if (data.report) {
        setBackendReport(data.report);
        setReport(buildNarrativeReport(template, data.report));
      }
      setInterviewState('completed');
      setCurrentStep(4);
    } catch {
      toast({
        title: 'Unable to finish',
        description: 'Please retry submitting the session.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      stopCamera();
    }
  };

  const statusBadge = useMemo(() => {
    if (interviewState === 'running') return <Badge className="bg-primary/15 text-primary">Interview in progress</Badge>;
    if (interviewState === 'completed') return <Badge className="bg-success/15 text-success">Report generated</Badge>;
    return <Badge variant="secondary">Idle</Badge>;
  }, [interviewState]);

  return (
    <Layout isAuthenticated>
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" />
            AI Interview Partner
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Mock technical interview with live proctoring</h1>
              <p className="text-muted-foreground mt-3 max-w-3xl">
                We call your FastAPI backend at <code className="font-mono">{INTERVIEW_API_URL}</code>, stream webcam frames for
                YOLO alerts, capture spoken answers, and display the scored report instantly.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3">
              {statusBadge}
              <Button size="lg" onClick={handleStartInterview} disabled={interviewState === 'running'}>
                {interviewState === 'running' ? 'Session live...' : 'Start Interview'}
              </Button>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Interview Timeline
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {interviewState === 'running' ? 'Live capture & transcripts' : 'Awaiting session'}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={interviewState === 'completed' ? 100 : (totalQuestions ? (answered / totalQuestions) * 100 : 0)} className="h-2" />
            <div className="grid gap-3 md:grid-cols-5">
              {timelineSteps.map((step, idx) => (
                <div
                  key={step}
                  className={cn('rounded-lg border p-3 text-sm', idx <= currentStep ? 'bg-success/10 border-success/30' : 'bg-muted/30')}
                >
                  <div className="flex items-center gap-2 font-medium">
                    {idx <= currentStep ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Brain className="h-4 w-4 text-muted-foreground" />}
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[3fr,2fr]">
          <Card className="space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Live interview station
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <div className="relative rounded-xl border bg-black/70 aspect-video overflow-hidden flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                    {!cameraReady && (
                      <div className="absolute text-xs text-muted-foreground">Camera preview appears after you start the interview.</div>
                    )}
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                  {lastAlert && (
                    <Alert variant="destructive">
                      <ShieldAlert className="h-4 w-4" />
                      <AlertTitle>Proctoring alert</AlertTitle>
                      <AlertDescription>{lastAlert.replace('_', ' ')}</AlertDescription>
                    </Alert>
                  )}
                </div>
                <div className="space-y-3">
                  <p className="text-xs uppercase text-muted-foreground">Current question</p>
                  <h2 className="text-xl font-semibold min-h-[80px]">
                    {currentQuestion ? currentQuestion.text : 'Start the interview to receive the first prompt.'}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={speakQuestion} disabled={!ttsSupported || !currentQuestion}>
                      <Volume2 className="h-4 w-4 mr-2" />
                      Play prompt
                    </Button>
                    <Button
                      variant={isRecording ? 'destructive' : 'secondary'}
                      size="sm"
                      onClick={isRecording ? handleStopAnswer : handleStartAnswer}
                      disabled={!sessionId}
                    >
                      {isRecording ? (
                        <>
                          <MicOff className="h-4 w-4 mr-2" />
                          Stop answer
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2" />
                          Start answer
                        </>
                      )}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleNextQuestion} disabled={currentQuestionIndex >= totalQuestions - 1}>
                      Next question
                    </Button>
                    <Button onClick={handleFinishInterview} disabled={!sessionId || isSubmitting}>
                      {isSubmitting ? 'Submitting...' : 'Finish & score'}
                    </Button>
                  </div>
                  <div className="rounded-lg border bg-muted/40 p-3 text-xs uppercase text-muted-foreground space-y-1">
                    <div className="flex justify-between">
                      <span>Speech-to-text</span>
                      <span>{sttSupported ? 'Available' : 'Unavailable'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Text-to-speech</span>
                      <span>{ttsSupported ? 'Available' : 'Unavailable'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <p className="text-sm font-semibold">Captured transcripts</p>
                {questions.map((q, idx) => (
                  <div key={q.id} className="rounded-lg border p-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        Q{idx + 1}. {q.text}
                      </span>
                      <Badge variant={transcripts[q.id]?.length ? 'default' : 'secondary'}>
                        {transcripts[q.id]?.length ? 'Answered' : 'Pending'}
                      </Badge>
                    </div>
                    {transcripts[q.id]?.map((answer, aIdx) => (
                      <p key={aIdx} className="text-sm text-muted-foreground">
                        “{answer}”
                      </p>
                    ))}
                    {!transcripts[q.id]?.length && <p className="text-sm text-muted-foreground">Awaiting response...</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Session checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Template</p>
                <p className="font-medium">{template?.title || 'Loading...'}</p>
                <p className="text-muted-foreground">{template?.description}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Session ID</p>
                <p className="font-mono text-xs">{sessionId || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-muted-foreground">Questions</p>
                <p>
                  {totalQuestions} total · {answered} answered
                </p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-3">
                <p className="font-semibold mb-1">How it works</p>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                  <li>Start interview → FastAPI session spins up.</li>
                  <li>Webcam frames stream every 4s to `/api/interview/frame`.</li>
                  <li>TTS reads prompts, STT uploads transcripts.</li>
                  <li>Finish session → backend scores & returns the report.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {backendReport && (
          <Card className="border-primary/30">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Backend summary</p>
                <CardTitle className="text-2xl">FastAPI Interview Report</CardTitle>
              </div>
              <div className="flex flex-col gap-2 text-right">
                <span className="text-sm font-medium text-muted-foreground">Overall</span>
                <Badge className="px-3 py-1 text-base">{backendReport.scores.overall}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>{backendReport.summary}</p>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs uppercase text-muted-foreground">Content</p>
                  <p className="text-2xl font-semibold">{backendReport.scores.content}</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs uppercase text-muted-foreground">Proctoring</p>
                  <p className="text-2xl font-semibold">{backendReport.scores.proctoring}</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="text-xs uppercase text-muted-foreground">Flags</p>
                  <p className="text-2xl font-semibold">{backendReport.flagged ? 'Yes' : 'No'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {report && (
          <div className="space-y-6">
            <Card className="border-primary/30">
              <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Candidate</p>
                  <CardTitle className="text-2xl">{report.candidate}</CardTitle>
                </div>
                <div className="flex flex-col gap-2 text-right">
                  <span className="text-sm font-medium text-muted-foreground">Decision</span>
                  <Badge
                    className={cn(
                      'px-3 py-1 text-base',
                      report.decision === 'Advance' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning',
                    )}
                  >
                    {report.decision}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 rounded-lg bg-muted/40">
                    <p className="text-xs uppercase text-muted-foreground">Overall Score</p>
                    <p className="text-3xl font-bold">{report.overallScore}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/40">
                    <p className="text-xs uppercase text-muted-foreground">Summary</p>
                    <p className="text-sm mt-2">{report.summary}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/40">
                    <p className="text-xs uppercase text-muted-foreground">Next Steps</p>
                    <p className="text-sm mt-2">{report.nextSteps[0]}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-success" />
                    Strength Highlights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.strengths.map((strength) => (
                    <div key={strength} className="p-3 rounded-lg border border-success/30 bg-success/5 text-sm">
                      {strength}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-warning" />
                    Focus Areas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.improvements.map((item) => (
                    <div key={item} className="p-3 rounded-lg border border-warning/30 bg-warning/5 text-sm">
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Competency Scores</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {report.competencies.map((competency) => (
                  <div key={competency.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <p className="font-medium">{competency.name}</p>
                        <Badge
                          className={cn(
                            competency.verdict === 'Strong' && 'bg-success/15 text-success',
                            competency.verdict === 'Good' && 'bg-primary/15 text-primary',
                            competency.verdict === 'Improve' && 'bg-destructive/15 text-destructive',
                          )}
                        >
                          {competency.verdict}
                        </Badge>
                      </div>
                      <span className="font-semibold">{competency.score}</span>
                    </div>
                    <Progress value={competency.score} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actionable Next Steps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {report.nextSteps.map((step) => (
                  <div key={step} className="p-3 rounded-lg border bg-muted/40 text-sm">
                    {step}
                  </div>
                ))}
                <Separator />
                <p className="text-sm text-muted-foreground">
                  Share this packet with your mentor or recruiter for detailed calibration. Re-run the mock anytime to gather
                  another report.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Interview;

