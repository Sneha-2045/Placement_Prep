import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Play, 
  Save, 
  Send, 
  Code, 
  BookOpen,
  MessageCircle,
  BarChart3,
  Clock,
  CheckCircle,
  Target,
  Users
} from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';
const COMPILER_URL = import.meta.env.VITE_COMPILER_URL || '';

const languages = [
  'javascript',
  'python',
  'java',
  'cpp'
];

const codeTemplates: Record<string, string> = {
  javascript: `function twoSum(nums, target) {
    // Your code here
    
}`,
  python: `def twoSum(nums, target):
    # Your code here
    pass`,
  java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
        
    }
}`,
  'cpp': `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your code here
        
    }
};`
};

export function ProblemDetail() {
  const { id } = useParams();
  const [problem, setProblem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('cpp');
  const [code, setCode] = useState(codeTemplates['cpp'] || '');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userSampleInput, setUserSampleInput] = useState('');
  const [isAIReviewing, setIsAIReviewing] = useState(false);
  const [aiReviewResult, setAIReviewResult] = useState<string|null>(null);
  const [runResult, setRunResult] = useState<string|null>(null);
  const [submitResult, setSubmitResult] = useState<string|null>(null);

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${API_URL}/api/problems/${id}`);
        setProblem(res.data);
        // Set code template based on language if needed
        setCode(codeTemplates[selectedLanguage] || '');
      } catch (err: any) {
        setError('Problem not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
    // eslint-disable-next-line
  }, [id]);

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    setCode(codeTemplates[language] || '');
  };

  // Placeholder for Run Code API call
  const handleRun = async () => {
    setIsRunning(true);
    setRunResult(null);
    try {
      const response = await axios.post(`${COMPILER_URL}/run`, {
        code,
        language: selectedLanguage,
        input: userSampleInput || ''
      });
  
      setRunResult(response.data.output || 'No output received.');
      
    } catch (err) {
      setRunResult('Run failed. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  // Real Submit API call
  const handleSubmit = async () => {
    if (!problem) return;
    setIsSubmitting(true);
    setSubmitResult(null);
    try {
      const token = localStorage.getItem('token');

      console.log("problem._id",problem._id);
      const res = await axios.post(
        `${API_URL}/api/submissions/${problem._id}`,
        {
          code,
          language: selectedLanguage,
          input: userSampleInput || problem.sampleInput || '',
          problemId:problem._id,
        
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );
      setSubmitResult(
        `Verdict: ${res.data.verdict}\nExpected: ${res.data.expected}\nGot: ${res.data.got}`
      );
    } catch (err: any) {
      setSubmitResult('Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Real AI Review API call
  const handleAIReview = async () => {
    setIsAIReviewing(true);
    setAIReviewResult(null);
    try {
      const res = await axios.post(
        `${COMPILER_URL}/ai-review`,
        {
          code
        }
      );
      setAIReviewResult(res.data.review || 'AI Review completed.');
    } catch (err: any) {
      setAIReviewResult('AI Review failed. Please try again.');
    } finally {
      setIsAIReviewing(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-success bg-success/20';
      case 'Medium': return 'text-warning bg-warning/20';
      case 'Hard': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto p-6">Loading...</div>;
  if (error || !problem) return <div className="max-w-7xl mx-auto p-6 text-destructive">{error || 'Problem not found'}</div>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/problems">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Problems
              </Link>
            </Button>
            <div className="h-4 w-px bg-border" />
            <div>
              <h1 className="text-2xl font-bold">{problem.title}</h1>
              <div className="flex items-center gap-4 mt-1">
                <Badge className={getDifficultyColor(problem.difficulty)}>
                  {problem.difficulty}
                </Badge>
                {/* Add more stats if needed */}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Problem Description */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Problem Description
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-line">{problem.description}</p>
                </div>

                {problem.examples && problem.examples.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Examples:</h4>
                    <div className="space-y-4">
                      {problem.examples.map((example: any, index: number) => (
                        <div key={index} className="bg-muted/50 p-4 rounded-lg">
                          <div className="font-medium text-sm mb-2">Example {index + 1}:</div>
                          <div className="space-y-1 text-sm">
                            <div><strong>Input:</strong> {example.input}</div>
                            <div><strong>Output:</strong> {example.output}</div>
                            <div><strong>Explanation:</strong> {example.explanation}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(problem.constraints) && problem.constraints.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Constraints:</h4>
                    <ul className="list-disc pl-6">
                      {problem.constraints.map((c: string, i: number) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Code Editor and Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Code Editor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Language</label>
                  <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Your Code</label>
                  <Textarea
                    className="font-mono min-h-[200px]"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Sample Input</label>
                  <Textarea
                    placeholder="Enter sample input (optional)"
                    value={userSampleInput}
                    onChange={e => setUserSampleInput(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                  </Button>
                  <Button 
                    variant="secondary"
                    onClick={handleAIReview}
                    disabled={isAIReviewing}
                  >
                    {isAIReviewing ? 'Reviewing...' : 'AI Review'}
                  </Button>
                </div>
                {aiReviewResult && (
                  <div className="mt-2 p-3 rounded bg-muted/40 text-sm">
                    <strong>AI Review Result:</strong>
                    <div>{aiReviewResult}</div>
                  </div>
                )}
                {submitResult && (
                  <div className="mt-2 p-3 bg-muted/30 rounded text-sm">
                    {submitResult}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Tabs */}
        <div className="mt-8">
          <Tabs defaultValue="discussion" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="discussion">
                <MessageCircle className="h-4 w-4 mr-2" />
                Discussion
              </TabsTrigger>
              <TabsTrigger value="solutions">
                <CheckCircle className="h-4 w-4 mr-2" />
                Solutions
              </TabsTrigger>
              <TabsTrigger value="submissions">
                <BarChart3 className="h-4 w-4 mr-2" />
                Submissions
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="discussion" className="mt-6">
              <Card>
                <CardContent className="text-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Discussion Forum</h3>
                  <p className="text-muted-foreground">
                    Share your thoughts and solutions with the community.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="solutions" className="mt-6">
              <Card>
                <CardContent className="text-center py-12">
                  <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Community Solutions</h3>
                  <p className="text-muted-foreground">
                    Browse solutions from other users after solving the problem.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="submissions" className="mt-6">
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Your Submissions</h3>
                  <p className="text-muted-foreground">
                    View your submission history and performance analytics.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}