
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import { 
  Clock, 
  Download, 
  Save, 
  Send, 
  AlertTriangle,
  Code,
  FileText,
  LogOut,
  Maximize,
  Shield
} from 'lucide-react';

const InternDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [timeLeft, setTimeLeft] = useState(7200); // 2 hours in seconds
  const [answers, setAnswers] = useState({
    theory: '',
    code: ''
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [autoSaveStatus, setAutoSaveStatus] = useState('Saved');

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-save effect
  useEffect(() => {
    const autoSave = setInterval(() => {
      setAutoSaveStatus('Saving...');
      // Mock save to Firebase
      setTimeout(() => setAutoSaveStatus('Saved'), 1000);
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSave);
  }, [answers]);

  // Fullscreen detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = document.fullscreenElement !== null;
      setIsFullscreen(isCurrentlyFullscreen);
      
      if (!isCurrentlyFullscreen && warningCount < 3) {
        setWarningCount(prev => prev + 1);
        alert(`Warning ${warningCount + 1}/3: Please return to fullscreen mode!`);
        
        if (warningCount >= 2) {
          handleAutoSubmit();
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [warningCount]);

  // Anti-cheat measures
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable common shortcuts
      if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'a')) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const enterFullscreen = () => {
    document.documentElement.requestFullscreen();
  };

  const handleAutoSubmit = () => {
    console.log('Auto-submitting exam...');
    // Here you would submit to Firebase
  };

  const handleManualSubmit = () => {
    if (confirm('Are you sure you want to submit your exam? This action cannot be undone.')) {
      console.log('Manually submitting exam...');
      // Here you would submit to Firebase
    }
  };

  const downloadQuestionPaper = () => {
    // Mock download
    const link = document.createElement('a');
    link.href = '#';
    link.download = 'question-paper-set-A.pdf';
    link.click();
  };

  const getTimerColor = () => {
    if (timeLeft > 1800) return 'exam-timer safe'; // > 30 minutes
    if (timeLeft > 600) return 'exam-timer warning'; // > 10 minutes
    return 'exam-timer'; // < 10 minutes (red)
  };

  if (!isFullscreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md card-elevated">
          <CardHeader className="text-center">
            <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
            <CardTitle>Fullscreen Required</CardTitle>
            <CardDescription>
              For exam security, you must enter fullscreen mode to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
              <div className="flex items-center gap-2 text-warning font-medium">
                <AlertTriangle className="w-4 h-4" />
                Security Notice
              </div>
              <p className="text-sm mt-2">
                Exiting fullscreen mode will result in warnings. 3 warnings will auto-submit your exam.
              </p>
            </div>
            <Button onClick={enterFullscreen} className="w-full gap-2">
              <Maximize className="w-4 h-4" />
              Enter Fullscreen Mode
            </Button>
            <Button variant="outline" onClick={logout} className="w-full gap-2">
              <LogOut className="w-4 h-4" />
              Exit Exam
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="exam-interface no-context-menu">
      {/* Header */}
      <header className="bg-card border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold">Programming Assessment</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Auto-save: {autoSaveStatus}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          {warningCount > 0 && (
            <div className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">Warnings: {warningCount}/3</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <span className={`text-xl font-mono font-bold ${getTimerColor()}`}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <Button onClick={downloadQuestionPaper} variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Question Paper
          </Button>

          <Button onClick={handleManualSubmit} size="sm" className="gap-2">
            <Send className="w-4 h-4" />
            Submit
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-2 gap-6 p-6 overflow-hidden">
        {/* Theory Answers */}
        <Card className="card-elevated flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Theory Answers
            </CardTitle>
            <CardDescription>
              Write your theoretical answers here
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <Textarea
              placeholder="Start writing your answers here..."
              className="flex-1 min-h-[400px] resize-none focus-professional"
              value={answers.theory}
              onChange={(e) => setAnswers(prev => ({ ...prev, theory: e.target.value }))}
            />
            <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
              <span>{answers.theory.length} characters</span>
              <Button size="sm" variant="outline" className="gap-2">
                <Save className="w-4 h-4" />
                Save
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Programming Section */}
        <Card className="card-elevated flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Programming Solution
            </CardTitle>
            <CardDescription>
              Write and test your code, then paste the final solution
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="mb-4">
              <Button 
                variant="outline" 
                className="w-full gap-2"
                onClick={() => window.open('https://onecompiler.com/python', '_blank')}
              >
                <Code className="w-4 h-4" />
                Open Online Compiler
              </Button>
            </div>
            
            <Textarea
              placeholder="Paste your final code solution here..."
              className="flex-1 min-h-[300px] font-mono text-sm resize-none focus-professional"
              value={answers.code}
              onChange={(e) => setAnswers(prev => ({ ...prev, code: e.target.value }))}
            />
            
            <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
              <span>{answers.code.split('\n').length} lines</span>
              <Button size="sm" variant="outline" className="gap-2">
                <Save className="w-4 h-4" />
                Save Code
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t px-6 py-4 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Intern: {currentUser?.name} | Session ID: EX001
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={logout}>
            Exit Exam
          </Button>
          <Button onClick={handleManualSubmit} size="sm" className="gap-2">
            <Send className="w-4 h-4" />
            Submit Exam
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default InternDashboard;
