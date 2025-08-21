
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { 
  Upload, 
  Clock, 
  Users, 
  FileText, 
  Play, 
  Pause, 
  Eye,
  LogOut,
  Settings,
  BarChart3
} from 'lucide-react';

const TrainerDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [examData, setExamData] = useState({
    title: '',
    instructions: '',
    duration: 120,
    questionSets: [] as File[]
  });

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      const newFiles = Array.from(files).slice(0, 4); // Limit to 4 files
      setExamData(prev => ({
        ...prev,
        questionSets: [...prev.questionSets, ...newFiles].slice(0, 4)
      }));
    }
  };

  const handleCreateExam = () => {
    console.log('Creating exam:', examData);
    // Here you would save to Firebase
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Settings className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Trainer Dashboard</h1>
              <p className="text-sm text-muted-foreground">Welcome, {currentUser?.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout} className="gap-2">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="create" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="create" className="gap-2">
              <FileText className="w-4 h-4" />
              Create Exam
            </TabsTrigger>
            <TabsTrigger value="monitor" className="gap-2">
              <Eye className="w-4 h-4" />
              Monitor
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Exam Setup */}
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Exam Configuration
                  </CardTitle>
                  <CardDescription>
                    Set up your exam parameters and instructions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Exam Title</Label>
                    <Input
                      id="title"
                      placeholder="Mid-term Programming Assessment"
                      value={examData.title}
                      onChange={(e) => setExamData(prev => ({ ...prev, title: e.target.value }))}
                      className="focus-professional"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="30"
                      max="300"
                      value={examData.duration}
                      onChange={(e) => setExamData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                      className="focus-professional"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Enter detailed exam instructions..."
                      className="min-h-[120px] focus-professional"
                      value={examData.instructions}
                      onChange={(e) => setExamData(prev => ({ ...prev, instructions: e.target.value }))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Question Sets Upload */}
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Question Sets
                  </CardTitle>
                  <CardDescription>
                    Upload up to 4 different question paper sets
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <Label htmlFor="questionSets" className="cursor-pointer">
                      <span className="text-primary hover:text-primary-hover font-medium">
                        Click to upload files
                      </span>
                      <span className="text-muted-foreground"> or drag and drop</span>
                    </Label>
                    <Input
                      id="questionSets"
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      PDF, DOC files up to 10MB each
                    </p>
                  </div>

                  {examData.questionSets.length > 0 && (
                    <div className="space-y-2">
                      <Label>Uploaded Files ({examData.questionSets.length}/4)</Label>
                      {examData.questionSets.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                          <FileText className="w-4 h-4" />
                          <span className="text-sm flex-1">{file.name}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setExamData(prev => ({
                                ...prev,
                                questionSets: prev.questionSets.filter((_, i) => i !== index)
                              }));
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button 
                    onClick={handleCreateExam} 
                    className="w-full gap-2"
                    disabled={!examData.title || examData.questionSets.length === 0}
                  >
                    <Play className="w-4 h-4" />
                    Create & Launch Exam
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="monitor" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="card-elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Active Interns
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">8</div>
                  <p className="text-sm text-muted-foreground">Currently taking exam</p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Time Remaining
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold exam-timer">45:32</div>
                  <p className="text-sm text-muted-foreground">Average time left</p>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Warnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-warning">3</div>
                  <p className="text-sm text-muted-foreground">Fullscreen violations</p>
                </CardContent>
              </Card>
            </div>

            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Live Monitoring</CardTitle>
                <CardDescription>Real-time intern activity and status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'John Doe', status: 'active', warnings: 0, timeLeft: '52:30' },
                    { name: 'Jane Smith', status: 'active', warnings: 1, timeLeft: '48:45' },
                    { name: 'Mike Johnson', status: 'warning', warnings: 2, timeLeft: '41:20' },
                  ].map((intern, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          intern.status === 'active' ? 'bg-success' : 'bg-warning'
                        }`} />
                        <span className="font-medium">{intern.name}</span>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <span>Warnings: {intern.warnings}</span>
                        <span className="font-mono">{intern.timeLeft}</span>
                        <Button size="sm" variant="outline">View</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Exam Analytics</CardTitle>
                <CardDescription>Performance metrics and insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  Analytics dashboard coming soon...
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TrainerDashboard;
