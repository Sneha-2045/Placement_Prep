import { useState, useEffect } from 'react';
import axios from 'axios';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Code, 
  Trophy, 
  Target, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Users,
  ArrowRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

export function Dashboard() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check for token in URL (for Google OAuth)
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    console.log("token",token);
    if (token) {
      localStorage.setItem('token', token);
      navigate('/dashboard', { replace: true });
      return;
    }
    console.log(localStorage.getItem('token'));
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        // Fetch dashboard (for recentSubmissions and recommendedProblems)
        const dashRes = await axios.get(`${API_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setDashboard(dashRes.data);
        // Fetch profile (for solvedProblems, currentStreak, firstname)
        const profileRes = await axios.get(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setProfile(profileRes.data);
      } catch (err: any) {
        setError(err.message || 'Error loading dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [location, navigate]);

  if (loading) return <div className="max-w-7xl mx-auto p-6">Loading dashboard...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-6 text-destructive">{error}</div>;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-primary rounded-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                Welcome back{profile && profile.firstname ? `, ${profile.firstname}` : ''}! 🚀
              </h1>
              <p className="text-primary-foreground/80 text-lg">
                Ready to crush some code today?
              </p>
            </div>
            <div className="hidden md:block">
              <Code className="h-16 w-16 opacity-20" />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover-glow-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{profile?.solvedProblems?.length || 0}</div>
            </CardContent>
          </Card>

          <Card className="hover-glow-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{profile?.currentStreak || 0} days</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Submissions */}
          <Card className="hover-glow-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Submissions
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/submissions">
                    View All
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboard?.recentSubmissions && dashboard.recentSubmissions.length > 0 ? (
                  dashboard.recentSubmissions.map((submission: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{submission.problemTitle}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            submission.difficulty === 'Easy' ? 'bg-success/20 text-success' :
                            submission.difficulty === 'Medium' ? 'bg-warning/20 text-warning' :
                            'bg-destructive/20 text-destructive'
                          }`}>
                            {submission.difficulty}
                          </span>
                          <span className="text-xs text-muted-foreground">{submission.timeAgo}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {submission.verdict === 'Accepted' ? (
                          <CheckCircle className="h-4 w-4 text-success" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-destructive" />
                        )}
                        <span className={`text-sm font-medium ${
                          submission.verdict === 'Accepted' ? 'text-success' : 'text-destructive'
                        }`}>
                          {submission.verdict}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No recent submissions.</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recommended Problems */}
          <Card className="hover-glow-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Recommended Problems
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/problems">
                    Browse All
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboard?.recommendedProblems && dashboard.recommendedProblems.length > 0 ? (
                  dashboard.recommendedProblems.map((problem: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors cursor-pointer">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium">{problem.title}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          problem.difficulty === 'Easy' ? 'bg-success/20 text-success' :
                          problem.difficulty === 'Medium' ? 'bg-warning/20 text-warning' :
                          'bg-destructive/20 text-destructive'
                        }`}>
                          {problem.difficulty}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {problem.tags && problem.tags.map((tag: string, index: number) => (
                          <span key={index} className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground">No recommendations at this time.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="hover-glow-primary">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button asChild className="h-auto p-6 flex-col space-y-2">
                <Link to="/problems">
                  <Code className="h-8 w-8" />
                  <span className="text-base font-medium">Solve Problems</span>
                  <span className="text-sm opacity-80">Practice coding challenges</span>
                </Link>
              </Button>
              
              <Button variant="accent" asChild className="h-auto p-6 flex-col space-y-2">
                <Link to="/leaderboard">
                  <Trophy className="h-8 w-8" />
                  <span className="text-base font-medium">View Leaderboard</span>
                  <span className="text-sm opacity-80">See top performers</span>
                </Link>
              </Button>
              
              <Button variant="secondary" asChild className="h-auto p-6 flex-col space-y-2">
                <Link to="/profile">
                  <Users className="h-8 w-8" />
                  <span className="text-base font-medium">Manage Profile</span>
                  <span className="text-sm opacity-80">Update your information</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}