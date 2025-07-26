import { useState, useEffect } from 'react';
import axios from 'axios';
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

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

export function Profile() {
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<any>({
    firstname: '',
    lastname: '',
    email: '',
    joinedDate: '',
    lastActive: '',
    solvedCount: 0,
    totalSubmissions: 0,
    accuracyRate: 0,
    rank: null,
    currentStreak: 0,
    totalPoints: 0,
    level: '',
    solvedProblems: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [rank, setRank] = useState<number | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        // Fetch profile data, which should be the single source of truth.
        const profileRes = await axios.get(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setProfile(profileRes.data);
        // Use the rank from the profile data directly
        setRank(profileRes.data.rank || null);
      } catch (err: any) {
        setError(err.message || 'Error loading profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Stats for grid
  const statsData = [
    { label: 'Total Points', value: profile.totalPoints, icon: Target, color: 'text-primary' },
    { label: 'Problems Solved', value: profile.solvedCount, icon: CheckCircle, color: 'text-success' },
    { label: 'Current Rank', value: rank ? `#${rank}` : 'Unranked', icon: Trophy, color: 'text-warning' },
    { label: 'Accuracy Rate', value: `${profile.accuracyRate}%`, icon: TrendingUp, color: 'text-accent' },
    { label: 'Current Streak', value: `${profile.currentStreak} days`, icon: Star, color: 'text-orange-500' },
    { label: 'Total Submissions', value: profile.totalSubmissions, icon: Code, color: 'text-purple-500' }
  ];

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

  if (loading) {
    return <div className="max-w-7xl mx-auto p-6"><div>Loading profile...</div></div>;
  }
  if (error) {
    return <div className="max-w-7xl mx-auto p-6"><div className="text-destructive">{error}</div></div>;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Profile Header */}
        <Card className="bg-gradient-card hover-glow-primary">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-2xl font-bold bg-gradient-primary text-primary-foreground">
                  {profile.firstname?.[0] || ''}{profile.lastname?.[0] || ''}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                  <div>
                    <h1 className="text-3xl font-bold">{profile.firstname} {profile.lastname}</h1>
                    <p className="text-muted-foreground">{profile.email}</p>
                  </div>
                  <Badge className={`text-sm ${getBadgeColor(profile.level)}`}>
                    <Award className="h-4 w-4 mr-1" />
                    {profile.level}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </div>
                    <div className="font-medium">{profile.email}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Joined</span>
                    </div>
                    <div className="font-medium">{profile.joinedDate ? new Date(profile.joinedDate).toLocaleDateString() : '-'}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Last Active</span>
                    </div>
                    <div className="font-medium">{profile.lastActive ? new Date(profile.lastActive).toLocaleDateString() : '-'}</div>
                  </div>
                  <div>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </div>
                </div>
                <div>
                  <span className="font-semibold">Rank:</span>{' '}
                  {rank ? `#${rank}` : 'Unranked'}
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
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="solved">Solved Problems</TabsTrigger>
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

          <TabsContent value="solved" className="mt-6">
            <Card className="hover-glow-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Solved Problems
                </CardTitle>
              </CardHeader>
              <CardContent>
                {profile.solvedProblems && profile.solvedProblems.length > 0 ? (
                  <ul className="space-y-2">
                    {profile.solvedProblems.map((problem: any, idx: number) => (
                      <li key={problem._id || idx} className="flex flex-col md:flex-row md:items-center gap-2 p-2 border rounded-md bg-muted/10">
                        <span className="font-semibold">{problem.title}</span>
                        <span className={`ml-2 px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(problem.difficulty)}`}>{problem.difficulty}</span>
                        <span className="text-xs text-muted-foreground">#{problem.problemNumber}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-muted-foreground">No problems solved yet.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}