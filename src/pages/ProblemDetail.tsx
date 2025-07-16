import { useState } from 'react';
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

const mockUser = {
  firstName: 'John',
  lastName: 'Doe',
};

const mockProblem = {
  id: 1,
  title: 'Two Sum',
  difficulty: 'Easy',
  acceptance: 92,
  submissions: 12450,
  tags: ['Array', 'Hash Table'],
  description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
  examples: [
    {
      input: 'nums = [2,7,11,15], target = 9',
      output: '[0,1]',
      explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
    },
    {
      input: 'nums = [3,2,4], target = 6',
      output: '[1,2]',
      explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
    }
  ],
  constraints: [
    '2 <= nums.length <= 10^4',
    '-10^9 <= nums[i] <= 10^9',
    '-10^9 <= target <= 10^9',
    'Only one valid answer exists.'
  ],
  companies: ['Amazon', 'Google', 'Microsoft', 'Facebook']
};

const languages = [
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'C',
  'Go',
  'Rust'
];

const codeTemplates: Record<string, string> = {
  JavaScript: `function twoSum(nums, target) {
    // Your code here
    
}`,
  Python: `def twoSum(nums, target):
    # Your code here
    pass`,
  Java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
        
    }
}`,
  'C++': `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your code here
        
    }
};`
};

export function ProblemDetail() {
  const { id } = useParams();
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');
  const [code, setCode] = useState(codeTemplates[selectedLanguage] || '');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    setCode(codeTemplates[language] || '');
  };

  const handleRun = async () => {
    setIsRunning(true);
    // Simulate running code
    setTimeout(() => {
      setIsRunning(false);
      console.log('Code executed');
    }, 2000);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      console.log('Code submitted');
    }, 3000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-success bg-success/20';
      case 'Medium': return 'text-warning bg-warning/20';
      case 'Hard': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  return (
    <Layout isAuthenticated user={mockUser}>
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
              <h1 className="text-2xl font-bold">{mockProblem.title}</h1>
              <div className="flex items-center gap-4 mt-1">
                <Badge className={getDifficultyColor(mockProblem.difficulty)}>
                  {mockProblem.difficulty}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span>{mockProblem.acceptance}% acceptance</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{mockProblem.submissions.toLocaleString()} submissions</span>
                </div>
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
                  <p className="whitespace-pre-line">{mockProblem.description}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Examples:</h4>
                  <div className="space-y-4">
                    {mockProblem.examples.map((example, index) => (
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

                <div>
                  <h4 className="font-semibold mb-2">Constraints:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {mockProblem.constraints.map((constraint, index) => (
                      <li key={index}>{constraint}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Tags:</h4>
                  <div className="flex flex-wrap gap-2">
                    {mockProblem.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Companies:</h4>
                  <div className="flex flex-wrap gap-2">
                    {mockProblem.companies.map((company, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {company}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Code Editor */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Code Editor
                  </CardTitle>
                  <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang} value={lang}>
                          {lang}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/30 p-4 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-2 flex items-center gap-2">
                    <Code className="h-3 w-3" />
                    Monaco Editor (Placeholder)
                  </div>
                  <Textarea
                    placeholder={`Write your ${selectedLanguage} code here...`}
                    className="min-h-[300px] font-mono text-sm bg-background/50"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={handleRun}
                    disabled={isRunning}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isRunning ? 'Running...' : 'Run Code'}
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                  </Button>
                </div>

                <Button variant="ghost" size="sm" className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
              </CardContent>
            </Card>

            {/* Test Results Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Test Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2" />
                  <p>Run your code to see test results</p>
                </div>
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