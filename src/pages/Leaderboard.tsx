import { useState, useEffect } from 'react';
import axios from 'axios';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Crown, TrendingUp, Target, Star, CheckCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

export function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch leaderboard
        const lbRes = await axios.get(`${API_URL}/api/users/leaderboard`);
        setLeaderboard(lbRes.data);
        // Fetch current user profile
        const token = localStorage.getItem('token');
        const profileRes = await axios.get(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setProfile(profileRes.data);
      } catch (err: any) {
        setError(err.message || 'Error loading leaderboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Medal className="h-6 w-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto p-6">Loading leaderboard...</div>;
  if (error) return <div className="max-w-7xl mx-auto p-6 text-destructive">{error}</div>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Leaderboard
          </h1>
          <p className="text-muted-foreground text-lg">
            See how you stack up against the best coders
          </p>
        </div>

        {/* Leaderboard Table */}
        <Card className="hover-glow-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Top Coders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left">Rank</th>
                  <th className="text-left">Name</th>
                  <th className="text-left">Problems Solved</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((user, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td>{getRankIcon(user.rank)}</td>
                    <td>{user.firstname}</td>
                    <td>{user.solvedCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Current User Stats */}
        {profile && (
          <Card className="border-primary/50 bg-primary/5 hover-glow-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Your Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="flex flex-col items-center">
                  <span className="text-lg font-semibold">Rank</span>
                  <span className="text-2xl font-bold text-primary">#{profile.rank || 'N/A'}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-semibold">Accuracy</span>
                  <span className="text-2xl font-bold text-primary">{profile.accuracyRate}%</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-semibold">Points</span>
                  <span className="text-2xl font-bold text-primary">{profile.totalPoints}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-semibold">Streak</span>
                  <span className="text-2xl font-bold text-primary">{profile.currentStreak} days</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-semibold">Solved</span>
                  <span className="text-2xl font-bold text-primary">{profile.solvedCount}</span>
                </div>
              </div>
              {/* Solved Problems List */}
              <div className="mt-6">
                <h3 className="font-semibold mb-2">Your Solved Problems</h3>
                {profile.solvedProblems && profile.solvedProblems.length > 0 ? (
                  <ul className="space-y-1">
                    {profile.solvedProblems.map((problem: any, idx: number) => (
                      <li key={problem._id || idx} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <span>{problem.title}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-muted-foreground">No problems solved yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}