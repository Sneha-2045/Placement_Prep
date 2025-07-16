import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  Code, 
  CheckCircle,
  Clock,
  Target,
  TrendingUp
} from 'lucide-react';

const mockUser = {
  firstName: 'John',
  lastName: 'Doe',
};

const mockProblems = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    acceptance: 92,
    submissions: 12450,
    tags: ['Array', 'Hash Table'],
    solved: true,
    description: 'Given an array of integers, return indices of the two numbers that add up to a specific target.'
  },
  {
    id: 2,
    title: 'Add Two Numbers',
    difficulty: 'Medium',
    acceptance: 78,
    submissions: 8920,
    tags: ['Linked List', 'Math'],
    solved: false,
    description: 'Add two numbers represented as linked lists and return the sum as a linked list.'
  },
  {
    id: 3,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    acceptance: 65,
    submissions: 15680,
    tags: ['Hash Table', 'String', 'Sliding Window'],
    solved: true,
    description: 'Find the length of the longest substring without repeating characters.'
  },
  {
    id: 4,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Hard',
    acceptance: 45,
    submissions: 3250,
    tags: ['Array', 'Binary Search', 'Divide and Conquer'],
    solved: false,
    description: 'Find the median of two sorted arrays in O(log(m+n)) time complexity.'
  },
  {
    id: 5,
    title: 'Palindrome Number',
    difficulty: 'Easy',
    acceptance: 89,
    submissions: 9870,
    tags: ['Math'],
    solved: true,
    description: 'Determine whether an integer is a palindrome without converting it to string.'
  },
  {
    id: 6,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    acceptance: 85,
    submissions: 11200,
    tags: ['String', 'Stack'],
    solved: false,
    description: 'Given a string containing just parentheses, determine if the input string is valid.'
  },
  {
    id: 7,
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    acceptance: 80,
    submissions: 7840,
    tags: ['Linked List', 'Recursion'],
    solved: true,
    description: 'Merge two sorted linked lists and return it as a sorted list.'
  },
  {
    id: 8,
    title: 'Generate Parentheses',
    difficulty: 'Medium',
    acceptance: 72,
    submissions: 5690,
    tags: ['String', 'Dynamic Programming', 'Backtracking'],
    solved: false,
    description: 'Generate all combinations of well-formed parentheses.'
  }
];

export function Problems() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [showSolvedOnly, setShowSolvedOnly] = useState(false);

  const filteredProblems = mockProblems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDifficulty = selectedDifficulty === 'All' || problem.difficulty === selectedDifficulty;
    const matchesSolved = !showSolvedOnly || problem.solved;
    
    return matchesSearch && matchesDifficulty && matchesSolved;
  });

  const stats = {
    total: mockProblems.length,
    solved: mockProblems.filter(p => p.solved).length,
    easy: mockProblems.filter(p => p.difficulty === 'Easy').length,
    medium: mockProblems.filter(p => p.difficulty === 'Medium').length,
    hard: mockProblems.filter(p => p.difficulty === 'Hard').length,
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
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Problems
            </h1>
            <p className="text-muted-foreground mt-1">
              Sharpen your coding skills with our curated problem set
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <CheckCircle className="h-4 w-4 text-success" />
              <span>{stats.solved}/{stats.total} Solved</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="hover-glow-primary">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </CardContent>
          </Card>
          <Card className="hover-glow-primary">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-success">{stats.solved}</div>
              <div className="text-sm text-muted-foreground">Solved</div>
            </CardContent>
          </Card>
          <Card className="hover-glow-primary">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-success">{stats.easy}</div>
              <div className="text-sm text-muted-foreground">Easy</div>
            </CardContent>
          </Card>
          <Card className="hover-glow-primary">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-warning">{stats.medium}</div>
              <div className="text-sm text-muted-foreground">Medium</div>
            </CardContent>
          </Card>
          <Card className="hover-glow-primary">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-destructive">{stats.hard}</div>
              <div className="text-sm text-muted-foreground">Hard</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search problems or tags..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {['All', 'Easy', 'Medium', 'Hard'].map((difficulty) => (
                  <Button
                    key={difficulty}
                    variant={selectedDifficulty === difficulty ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedDifficulty(difficulty)}
                  >
                    {difficulty}
                  </Button>
                ))}
              </div>
              <Button
                variant={showSolvedOnly ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowSolvedOnly(!showSolvedOnly)}
              >
                Solved Only
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Problems List */}
        <div className="grid gap-4">
          {filteredProblems.map((problem) => (
            <Card key={problem.id} className="hover-glow-primary transition-all duration-200 hover:scale-[1.01]">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {problem.solved && (
                        <CheckCircle className="h-5 w-5 text-success" />
                      )}
                      <Link 
                        to={`/problems/${problem.id}`}
                        className="text-lg font-semibold hover:text-primary transition-colors"
                      >
                        {problem.title}
                      </Link>
                      <Badge className={getDifficultyColor(problem.difficulty)}>
                        {problem.difficulty}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-3 line-clamp-2">
                      {problem.description}
                    </p>
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Target className="h-4 w-4" />
                        <span>{problem.acceptance}% acceptance</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <TrendingUp className="h-4 w-4" />
                        <span>{problem.submissions.toLocaleString()} submissions</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {problem.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="ml-4">
                    <Button asChild>
                      <Link to={`/problems/${problem.id}`}>
                        <Code className="h-4 w-4 mr-2" />
                        Solve
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProblems.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Code className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No problems found</h3>
              <p className="text-muted-foreground">
                Try adjusting your filters or search query.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}