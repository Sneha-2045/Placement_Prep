import { useState, useEffect } from 'react';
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
  TrendingUp,
  Plus,
  Sparkles,
  Edit,
  Trash2
} from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';
const COMPILER_URL = import.meta.env.VITE_COMPILER_URL || 'http://localhost:8000';

export function Problems() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [showSolvedOnly, setShowSolvedOnly] = useState(false);
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showUpdate, setShowUpdate] = useState<{open: boolean, problem: any|null}>({open: false, problem: null});
  const [showAIGen, setShowAIGen] = useState(false);
  const [aiPrompt, setAIPrompt] = useState('');
  const [aiGeneratedProblem, setAIGeneratedProblem] = useState('');
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [showDelete, setShowDelete] = useState<{open: boolean, problem: any|null}>({open: false, problem: null});
  const [profile, setProfile] = useState<any>(null); // Changed from currentUser to profile
  
  // Form state for creating problems
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    inputFormat: '',
    outputFormat: '',
    sampleInput: '',
    sampleOutput: '',
    difficulty: 'Easy',
    tags: '',
    examples: [
      { input: '', output: '', explanation: '' }
    ]
  });
  const [isCreating, setIsCreating] = useState(false);

  // State for update form
  const [updateForm, setUpdateForm] = useState({
    _id: '',
    title: '',
    description: '',
    inputFormat: '',
    outputFormat: '',
    sampleInput: '',
    sampleOutput: '',
    difficulty: 'Easy',
    tags: '',
    examples: [
      { input: '', output: '', explanation: '' }
    ]
  });
  const [isUpdating, setIsUpdating] = useState(false);

  // Add handlers for examples
  const handleExampleChange = (idx: number, field: string, value: string) => {
    setCreateForm((prev) => {
      const updated = [...prev.examples];
      updated[idx][field] = value;
      return { ...prev, examples: updated };
    });
  };
  const addExample = () => {
    setCreateForm((prev) => ({ ...prev, examples: [...prev.examples, { input: '', output: '', explanation: '' }] }));
  };
  const removeExample = (idx: number) => {
    setCreateForm((prev) => ({ ...prev, examples: prev.examples.filter((_, i) => i !== idx) }));
  };

  // Handlers for update examples
  const handleUpdateExampleChange = (idx: number, field: string, value: string) => {
    setUpdateForm((prev) => {
      const updated = [...prev.examples];
      updated[idx][field] = value;
      return { ...prev, examples: updated };
    });
  };
  const addUpdateExample = () => {
    setUpdateForm((prev) => ({ ...prev, examples: [...prev.examples, { input: '', output: '', explanation: '' }] }));
  };
  const removeUpdateExample = (idx: number) => {
    setUpdateForm((prev) => ({ ...prev, examples: prev.examples.filter((_, i) => i !== idx) }));
  };

  // Handle create problem form submission
  const handleCreateProblem = async () => {
    setIsCreating(true);
    try {
      const problemData = {
        ...createForm,
        tags: createForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        problemNumber: problems.length + 1 // Auto-assign next number
      };
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/api/problems/create`, problemData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      
      // Add new problem to the list
      setProblems([...problems, res.data]);
      setShowCreate(false);
      setCreateForm({
        title: '',
        description: '',
        inputFormat: '',
        outputFormat: '',
        sampleInput: '',
        sampleOutput: '',
        difficulty: 'Easy',
        tags: '',
        examples: [{ input: '', output: '', explanation: '' }]
      });
    } catch (err: any) {
      alert('Failed to create problem: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsCreating(false);
    }
  };

  // Open update dialog and populate form
  const openUpdateDialog = (problem: any) => {
    setUpdateForm({
      _id: problem._id, // Make sure _id is set
      title: problem.title,
      description: problem.description,
      inputFormat: problem.inputFormat || '',
      outputFormat: problem.outputFormat || '',
      sampleInput: problem.sampleInput || '',
      sampleOutput: problem.sampleOutput || '',
      difficulty: problem.difficulty || 'Easy',
      tags: (problem.tags || []).join(', '),
      examples: problem.examples && problem.examples.length > 0 ? problem.examples : [{ input: '', output: '', explanation: '' }]
    });
    setShowUpdate({ open: true, problem });
  };

  // Update problem handler
  const handleUpdateProblem = async (problemId: string) => {
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      // Only send allowed fields (no _id or createdBy)
      const updateData = {
        title: updateForm.title,
        description: updateForm.description,
        inputFormat: updateForm.inputFormat,
        outputFormat: updateForm.outputFormat,
        sampleInput: updateForm.sampleInput,
        sampleOutput: updateForm.sampleOutput,
        difficulty: updateForm.difficulty,
        tags: updateForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        examples: updateForm.examples
      };
      const res = await axios.put(`${API_URL}/api/problems/${problemId}`, updateData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setProblems(problems.map(p => (p._id === problemId ? res.data : p)));
      setShowUpdate({ open: false, problem: null });
    } catch (err: any) {
      alert('Failed to update problem: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete problem handler
  const handleDeleteProblem = async (problemId: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/problems/${problemId}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setProblems(problems.filter(p => p._id !== problemId));
      setShowDelete({ open: false, problem: null });
    } catch (err: any) {
      alert('Failed to delete problem: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAIGenerateProblem = async () => {
    setIsAIGenerating(true);
    setAIGeneratedProblem('');
    try {
      const res = await axios.post(`${COMPILER_URL}/generate-problem`, { prompt: aiPrompt });
      setAIGeneratedProblem(res.data.problem || 'No problem generated.');
    } catch (err: any) {
      setAIGeneratedProblem('Failed to generate problem.');
    } finally {
      setIsAIGenerating(false);
    }
  };

  // Fetch profile and problems from backend
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch profile for solvedProblems
        const token = localStorage.getItem('token');
        const profileRes = await axios.get(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setProfile(profileRes.data);
        
        // Fetch problems
        const problemsRes = await axios.get(`${API_URL}/api/problems`);
        setProblems(problemsRes.data);
      } catch (err: any) {
        setError(err.message || 'Error loading data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (problem.tags && problem.tags.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesDifficulty = selectedDifficulty === 'All' || problem.difficulty === selectedDifficulty;
    
    // Use profile.solvedProblems for filtering if showSolvedOnly is true
    const solvedProblemIds = profile?.solvedProblems?.map((p: any) => p._id) || [];
    const isSolved = solvedProblemIds.includes(problem._id);
    const matchesSolved = !showSolvedOnly || isSolved;
    
    return matchesSearch && matchesDifficulty && matchesSolved;
  });

  const stats = {
    total: problems.length,
    solved: profile?.solvedProblems?.length || 0,
    easy: problems.filter(p => p.difficulty === 'Easy').length,
    medium: problems.filter(p => p.difficulty === 'Medium').length,
    hard: problems.filter(p => p.difficulty === 'Hard').length,
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-success bg-success/20';
      case 'Medium': return 'text-warning bg-warning/20';
      case 'Hard': return 'text-destructive bg-destructive/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto p-6"><div>Loading problems...</div></div>;
  }
  if (error) {
    return <div className="max-w-7xl mx-auto p-6"><div className="text-destructive">{error}</div></div>;
  }

  return (
    <Layout isAuthenticated user={profile}>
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
          <div className="flex items-center space-x-2">
            <Dialog open={showCreate} onOpenChange={setShowCreate}>
              <DialogTrigger asChild>
                <Button variant="success" size="sm" className="flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Create Problem
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[80vh] overflow-y-auto p-4">
                <DialogHeader>
                  <DialogTitle>Create Problem</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title *</label>
                    <Input 
                      placeholder="Problem title"
                      value={createForm.title}
                      onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description *</label>
                    <Textarea 
                      placeholder="Problem description"
                      value={createForm.description}
                      onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Input Format</label>
                    <Textarea 
                      placeholder="Describe the input format"
                      value={createForm.inputFormat}
                      onChange={(e) => setCreateForm({...createForm, inputFormat: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Output Format</label>
                    <Textarea 
                      placeholder="Describe the output format"
                      value={createForm.outputFormat}
                      onChange={(e) => setCreateForm({...createForm, outputFormat: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sample Input</label>
                    <Textarea 
                      placeholder="Sample input for testing"
                      value={createForm.sampleInput}
                      onChange={(e) => setCreateForm({...createForm, sampleInput: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sample Output</label>
                    <Textarea 
                      placeholder="Expected output for sample input"
                      value={createForm.sampleOutput}
                      onChange={(e) => setCreateForm({...createForm, sampleOutput: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Difficulty</label>
                    <Select 
                      value={createForm.difficulty} 
                      onValueChange={(value) => setCreateForm({...createForm, difficulty: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Tags</label>
                    <Input 
                      placeholder="Array, Hash Table, String (comma separated)"
                      value={createForm.tags}
                      onChange={(e) => setCreateForm({...createForm, tags: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Examples</label>
                    {createForm.examples.map((ex, idx) => (
                      <div key={idx} className="flex flex-col gap-1 mb-2 border p-2 rounded-md bg-muted/10">
                        <Input
                          placeholder="Example input"
                          value={ex.input}
                          onChange={e => handleExampleChange(idx, 'input', e.target.value)}
                          className="mb-1"
                        />
                        <Input
                          placeholder="Example output"
                          value={ex.output}
                          onChange={e => handleExampleChange(idx, 'output', e.target.value)}
                          className="mb-1"
                        />
                        <Input
                          placeholder="Explanation (optional)"
                          value={ex.explanation}
                          onChange={e => handleExampleChange(idx, 'explanation', e.target.value)}
                          className="mb-1"
                        />
                        {createForm.examples.length > 1 && (
                          <Button type="button" variant="destructive" size="sm" onClick={() => removeExample(idx)}>
                            Remove Example
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={addExample}>
                      Add Example
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleCreateProblem}
                    disabled={isCreating || !createForm.title || !createForm.description}
                  >
                    {isCreating ? 'Creating...' : 'Create Problem'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={showAIGen} onOpenChange={setShowAIGen}>
              <DialogTrigger asChild>
                <Button variant="secondary" size="sm" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" /> Generate Problem with AI
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[80vh] overflow-y-auto p-4">
                <DialogHeader>
                  <DialogTitle>Generate Problem with AI</DialogTitle>
                </DialogHeader>
                <DialogDescription>
                  Enter a prompt to generate a coding problem using AI.
                </DialogDescription>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Prompt</label>
                    <Textarea
                      placeholder="Describe the problem you want to generate..."
                      value={aiPrompt}
                      onChange={e => setAIPrompt(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAIGenerateProblem} disabled={isAIGenerating || !aiPrompt}>
                    {isAIGenerating ? 'Generating...' : 'Generate'}
                  </Button>
                  {aiGeneratedProblem && (
                    <div className="mt-2 p-3 rounded bg-muted/40 text-sm">
                      <strong>Generated Problem:</strong>
                      <div>{aiGeneratedProblem}</div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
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
          {filteredProblems.map((problem) => {
            // Debug log
            console.log('Problem:', problem, 'CreatedBy:', problem.createdBy, 'Profile ID:', profile?._id);
            // Universal owner check
            const isOwner =
              (problem.createdBy === profile?._id) ||
              (problem.createdBy && problem.createdBy._id === profile?._id) ||
              (problem.createdBy && problem.createdBy.toString && problem.createdBy.toString() === profile?._id);
            return (
              <Card key={problem._id} className="hover-glow-primary transition-all duration-200 hover:scale-[1.01]">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {profile?.solvedProblems?.includes(problem._id) && (
                          <CheckCircle className="h-5 w-5 text-success" />
                        )}
                        <Link 
                          to={`/api/problems/${problem._id}`}
                          className="text-lg font-semibold hover:text-primary transition-colors"
                        >
                          {problem.problemNumber ? `#${problem.problemNumber} ` : ''}{problem.title}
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
                          <span>Problem #{problem.problemNumber}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>Created: {problem.createdAt ? new Date(problem.createdAt).toLocaleString() : 'N/A'}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {problem.tags && problem.tags.map((tag: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      {problem.createdBy === profile?._id && (
                        <div className="mt-2 text-xs bg-muted/40 rounded p-2">
                          <div><strong>Sample Input:</strong> <pre className="whitespace-pre-wrap">{problem.sampleInput || 'N/A'}</pre></div>
                          <div className="mt-1"><strong>Sample Output:</strong> <pre className="whitespace-pre-wrap">{problem.sampleOutput || 'N/A'}</pre></div>
                          {problem.examples && problem.examples.length > 0 && (
                            <>
                              <div className="mt-2"><strong>Examples:</strong></div>
                              {problem.examples.map((ex, idx) => (
                                <div key={idx} className="mt-1 text-sm">
                                  <strong>Example {idx + 1}:</strong>
                                  <div><strong>Input:</strong> <pre className="whitespace-pre-wrap">{ex.input}</pre></div>
                                  <div><strong>Output:</strong> <pre className="whitespace-pre-wrap">{ex.output}</pre></div>
                                  {ex.explanation && <div><strong>Explanation:</strong> {ex.explanation}</div>}
                                </div>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 flex flex-col gap-2">
                      <Button asChild>
                        <Link to={`/problems/${problem._id}`}>
                          <Code className="h-4 w-4 mr-2" />
                          Solve
                        </Link>
                      </Button>
                      {profile && isOwner && (
                        <>
                          <Dialog open={showUpdate.open && showUpdate.problem?._id === problem._id} onOpenChange={open => setShowUpdate({open, problem: open ? problem : null})}>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" className="mt-2 flex items-center gap-2">
                                <Edit className="h-4 w-4" /> Update
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-h-[80vh] overflow-y-auto p-4">
                              <DialogHeader>
                                <DialogTitle>Update Problem</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <label className="text-sm font-medium">Title *</label>
                                  <Input
                                    placeholder="Problem title"
                                    value={updateForm.title}
                                    onChange={e => setUpdateForm({ ...updateForm, title: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Description *</label>
                                  <Textarea
                                    placeholder="Problem description"
                                    value={updateForm.description}
                                    onChange={e => setUpdateForm({ ...updateForm, description: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Input Format</label>
                                  <Textarea
                                    placeholder="Describe the input format"
                                    value={updateForm.inputFormat}
                                    onChange={e => setUpdateForm({ ...updateForm, inputFormat: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Output Format</label>
                                  <Textarea
                                    placeholder="Describe the output format"
                                    value={updateForm.outputFormat}
                                    onChange={e => setUpdateForm({ ...updateForm, outputFormat: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Sample Input</label>
                                  <Textarea
                                    placeholder="Sample input for testing"
                                    value={updateForm.sampleInput}
                                    onChange={e => setUpdateForm({ ...updateForm, sampleInput: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Sample Output</label>
                                  <Textarea
                                    placeholder="Expected output for sample input"
                                    value={updateForm.sampleOutput}
                                    onChange={e => setUpdateForm({ ...updateForm, sampleOutput: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Difficulty</label>
                                  <Select
                                    value={updateForm.difficulty}
                                    onValueChange={value => setUpdateForm({ ...updateForm, difficulty: value })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Easy">Easy</SelectItem>
                                      <SelectItem value="Medium">Medium</SelectItem>
                                      <SelectItem value="Hard">Hard</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Tags</label>
                                  <Input
                                    placeholder="Array, Hash Table, String (comma separated)"
                                    value={updateForm.tags}
                                    onChange={e => setUpdateForm({ ...updateForm, tags: e.target.value })}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Examples</label>
                                  {updateForm.examples.map((ex, idx) => (
                                    <div key={idx} className="flex flex-col gap-1 mb-2 border p-2 rounded-md bg-muted/10">
                                      <Input
                                        placeholder="Example input"
                                        value={ex.input}
                                        onChange={e => handleUpdateExampleChange(idx, 'input', e.target.value)}
                                        className="mb-1"
                                      />
                                      <Input
                                        placeholder="Example output"
                                        value={ex.output}
                                        onChange={e => handleUpdateExampleChange(idx, 'output', e.target.value)}
                                        className="mb-1"
                                      />
                                      <Input
                                        placeholder="Explanation (optional)"
                                        value={ex.explanation}
                                        onChange={e => handleUpdateExampleChange(idx, 'explanation', e.target.value)}
                                        className="mb-1"
                                      />
                                      {updateForm.examples.length > 1 && (
                                        <Button type="button" variant="destructive" size="sm" onClick={() => removeUpdateExample(idx)}>
                                          Remove Example
                                        </Button>
                                      )}
                                    </div>
                                  ))}
                                  <Button type="button" variant="outline" size="sm" onClick={addUpdateExample}>
                                    Add Example
                                  </Button>
                                </div>
                              </div>
                              <DialogFooter>
                                <Button onClick={() => handleUpdateProblem(problem._id)} disabled={isUpdating || !updateForm.title || !updateForm.description}>
                                  {isUpdating ? 'Updating...' : 'Update Problem'}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <AlertDialog open={showDelete.open && showDelete.problem?._id === problem._id} onOpenChange={open => setShowDelete({ open, problem: open ? problem : null })}>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm" className="mt-2 flex items-center gap-2">
                                <Trash2 className="h-4 w-4" /> Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Problem</AlertDialogTitle>
                              </AlertDialogHeader>
                              <p>Are you sure you want to delete this problem?</p>
                              <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setShowDelete({ open: false, problem: null })}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteProblem(problem._id)} className="bg-destructive text-white hover:bg-destructive/90">
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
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