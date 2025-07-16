import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Trophy, 
  Target, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Code,
  TrendingUp,
  Mail,
  Edit,
  Star,
  Award
} from 'lucide-react';

const mockUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  username: 'JohnDoe2024',
  rank: 142,
  points: 1250,
  problemsSolved: 45,
  totalSubmissions: 67,
  accuracy: 85,
  streak: 7,
  maxStreak: 15,
  joinDate: '2024-01-15',
  lastActive: '2024-03-15',
  badge: 'Advanced'
};

const mockSubmissions = [
  {
    id: 1,
    problem: 'Two Sum',
    difficulty: 'Easy',
    status: 'Accepted',
    language: 'JavaScript',
    time: '2 hours ago',
    runtime: '68ms',
    memory: '44.2MB'
  },
  {
    id: 2,
    problem: 'Binary Tree Inorder Traversal',
    difficulty: 'Medium',
    status: 'Wrong Answer',
    language: 'Python',
    time: '1 day ago',
    runtime: '-',
    memory: '-'
  },
  {
    id: 3,
    problem: 'Merge Sort Implementation',
    difficulty: 'Medium',
    status: 'Accepted',
    language: 'Java',
    time: '2 days ago',
    runtime: '2ms',
    memory: '42.1MB'
  },
  {
    id: 4,
    problem: 'Valid Parentheses',
    difficulty: 'Easy',
    status: 'Accepted',
    language: 'C++',
    time: '3 days ago',
    runtime: '0ms',
    memory: '6.4MB'
  },
  {
    id: 5,
    problem: 'Longest Common Subsequence',
    difficulty: 'Hard',
    status: 'Time Limit Exceeded',
    language: 'Python',
    time: '5 days ago',
    runtime: '-',
    memory: '-'
  }
];

const solvedProblems = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    solvedAt: '2024-03-15',
    attempts: 2,
    bestRuntime: '68ms'
  },
  {
    id: 3,
    title: 'Merge Sort Implementation',
    difficulty: 'Medium',
    solvedAt: '2024-03-13',
    attempts: 1,
    bestRuntime: '2ms'
  },
  {
    id: 4,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    solvedAt: '2024-03-12',
    attempts: 1,
    bestRuntime: '0ms'
  },
  {
    id: 7,
    title: 'Palindrome Number',
    difficulty: 'Easy',
    solvedAt: '2024-03-10',
    attempts: 3,
    bestRuntime: '152ms'
  }
];

const statsData = [
  { label: 'Total Points', value: mockUser.points, icon: Target, color: 'text-primary' },
  { label: 'Problems Solved', value: mockUser.problemsSolved, icon: CheckCircle, color: 'text-success' },
  { label: 'Current Rank', value: `#${mockUser.rank}`, icon: Trophy, color: 'text-warning' },
  { label: 'Accuracy Rate', value: `${mockUser.accuracy}%`, icon: TrendingUp, color: 'text-accent' },
  { label: 'Current Streak', value: `${mockUser.streak} days`, icon: Star, color: 'text-orange-500' },
  { label: 'Total Submissions', value: mockUser.totalSubmissions, icon: Code, color: 'text-purple-500' }
];

export function Profile() {
  const [activeTab, setActiveTab] = useState('overview');

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-success bg-success/20';
      case 'Medium': return 'text-warning bg-warning/20';
      case 'Hard': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted': return 'text-success';
      case 'Wrong Answer': return 'text-destructive';
      case 'Time Limit Exceeded': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Accepted': return <CheckCircle className="h-4 w-4" />;
      case 'Wrong Answer': return <AlertCircle className="h-4 w-4" />;
      case 'Time Limit Exceeded': return <Clock className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'Grandmaster': return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white';
      case 'Master': return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white';
      case 'Expert': return 'bg-gradient-to-r from-green-500 to-emerald-500 text-white';
      case 'Advanced': return 'bg-gradient-to-r from-orange-500 to-amber-500 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Layout isAuthenticated user={mockUser}>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Profile Header */}
        <Card className="bg-gradient-card hover-glow-primary">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-2xl font-bold bg-gradient-primary text-primary-foreground">
                  {mockUser.firstName[0]}{mockUser.lastName[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                  <div>
                    <h1 className="text-3xl font-bold">{mockUser.firstName} {mockUser.lastName}</h1>
                    <p className="text-muted-foreground">@{mockUser.username}</p>
                  </div>
                  <Badge className={`text-sm ${getBadgeColor(mockUser.badge)}`}>
                    <Award className="h-4 w-4 mr-1" />
                    {mockUser.badge}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </div>
                    <div className="font-medium">{mockUser.email}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Joined</span>
                    </div>
                    <div className="font-medium">{new Date(mockUser.joinDate).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Last Active</span>
                    </div>
                    <div className="font-medium">{new Date(mockUser.lastActive).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="hover-glow-primary">
                <CardContent className="p-4 text-center">
                  <Icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs Section */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="solved">Questions Solved</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Progress Chart Placeholder */}
              <Card className="hover-glow-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Progress Chart
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-muted/30 rounded-lg flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <TrendingUp className="h-12 w-12 mx-auto mb-2" />
                      <p>Progress visualization coming soon</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Calendar Placeholder */}
              <Card className="hover-glow-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Activity Calendar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-muted/30 rounded-lg flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-2" />
                      <p>Activity calendar coming soon</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="submissions" className="mt-6">
            <Card className="hover-glow-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Recent Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSubmissions.map((submission) => (
                    <div key={submission.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center gap-2 ${getStatusColor(submission.status)}`}>
                          {getStatusIcon(submission.status)}
                          <span className="font-medium text-sm">{submission.status}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold">{submission.problem}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getDifficultyColor(submission.difficulty)}>
                              {submission.difficulty}
                            </Badge>
                            <span className="text-sm text-muted-foreground">{submission.language}</span>
                            <span className="text-sm text-muted-foreground">{submission.time}</span>
                          </div>
                        </div>
                      </div>
                      {submission.status === 'Accepted' && (
                        <div className="text-right text-sm">
                          <div className="text-muted-foreground">Runtime: {submission.runtime}</div>
                          <div className="text-muted-foreground">Memory: {submission.memory}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="solved" className="mt-6">
            <Card className="hover-glow-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Solved Problems ({solvedProblems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {solvedProblems.map((problem) => (
                    <div key={problem.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <CheckCircle className="h-5 w-5 text-success" />
                        <div>
                          <h3 className="font-semibold">{problem.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getDifficultyColor(problem.difficulty)}>
                              {problem.difficulty}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              Solved on {new Date(problem.solvedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-muted-foreground">Best: {problem.bestRuntime}</div>
                        <div className="text-muted-foreground">{problem.attempts} attempt{problem.attempts > 1 ? 's' : ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}