import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Medal, 
  Crown, 
  Search, 
  TrendingUp, 
  Target, 
  Users,
  Filter,
  Star
} from 'lucide-react';

const mockUser = {
  firstName: 'John',
  lastName: 'Doe',
};

const mockLeaderboard = [
  {
    rank: 1,
    username: 'CodeMaster2024',
    name: 'Alex Johnson',
    points: 2850,
    problemsSolved: 156,
    accuracy: 94,
    streak: 28,
    badge: 'Grandmaster'
  },
  {
    rank: 2,
    username: 'AlgoExpert',
    name: 'Sarah Chen',
    points: 2720,
    problemsSolved: 142,
    accuracy: 91,
    streak: 21,
    badge: 'Master'
  },
  {
    rank: 3,
    username: 'DevNinja',
    name: 'Michael Brown',
    points: 2650,
    problemsSolved: 138,
    accuracy: 89,
    streak: 15,
    badge: 'Master'
  },
  {
    rank: 4,
    username: 'DataStructure',
    name: 'Emily Davis',
    points: 2580,
    problemsSolved: 134,
    accuracy: 92,
    streak: 19,
    badge: 'Expert'
  },
  {
    rank: 5,
    username: 'BinaryTree',
    name: 'James Wilson',
    points: 2520,
    problemsSolved: 129,
    accuracy: 87,
    streak: 12,
    badge: 'Expert'
  },
  {
    rank: 142,
    username: 'JohnDoe2024',
    name: 'John Doe',
    points: 1250,
    problemsSolved: 45,
    accuracy: 85,
    streak: 7,
    badge: 'Advanced',
    isCurrentUser: true
  }
];

const topPerformers = mockLeaderboard.slice(0, 5);
const currentUserRank = mockLeaderboard.find(user => user.isCurrentUser);

export function Leaderboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFrame, setTimeFrame] = useState('All Time');

  const filteredUsers = mockLeaderboard.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Medal className="h-6 w-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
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

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Layout isAuthenticated user={mockUser}>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Leaderboard
          </h1>
          <p className="text-muted-foreground text-lg">
            See how you stack up against the best coders
          </p>
        </div>

        {/* Top 3 Podium */}
        <Card className="bg-gradient-card hover-glow-primary">
          <CardHeader>
            <CardTitle className="text-center flex items-center justify-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              Hall of Fame
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Second Place */}
              <div className="order-1 md:order-1 text-center">
                <div className="relative">
                  <div className="bg-gradient-to-r from-gray-300 to-gray-500 rounded-lg p-6 h-32 flex items-end justify-center">
                    <div className="text-center">
                      <Medal className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <div className="text-white font-bold text-lg">#2</div>
                    </div>
                  </div>
                  <Avatar className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 h-16 w-16 border-4 border-background">
                    <AvatarFallback className="text-lg font-bold bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                      {getInitials(topPerformers[1]?.name || '')}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="mt-6">
                  <h3 className="font-bold text-lg">{topPerformers[1]?.name}</h3>
                  <p className="text-muted-foreground text-sm">@{topPerformers[1]?.username}</p>
                  <p className="text-xl font-bold text-primary mt-2">{topPerformers[1]?.points} pts</p>
                </div>
              </div>

              {/* First Place */}
              <div className="order-2 md:order-2 text-center">
                <div className="relative">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg p-6 h-40 flex items-end justify-center">
                    <div className="text-center">
                      <Crown className="h-10 w-10 text-yellow-100 mx-auto mb-2" />
                      <div className="text-white font-bold text-xl">#1</div>
                    </div>
                  </div>
                  <Avatar className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 h-20 w-20 border-4 border-background">
                    <AvatarFallback className="text-xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      {getInitials(topPerformers[0]?.name || '')}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="mt-8">
                  <h3 className="font-bold text-xl">{topPerformers[0]?.name}</h3>
                  <p className="text-muted-foreground">@{topPerformers[0]?.username}</p>
                  <p className="text-2xl font-bold text-primary mt-2">{topPerformers[0]?.points} pts</p>
                  <Badge className="mt-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                    {topPerformers[0]?.badge}
                  </Badge>
                </div>
              </div>

              {/* Third Place */}
              <div className="order-3 md:order-3 text-center">
                <div className="relative">
                  <div className="bg-gradient-to-r from-amber-500 to-amber-700 rounded-lg p-6 h-32 flex items-end justify-center">
                    <div className="text-center">
                      <Medal className="h-8 w-8 text-amber-200 mx-auto mb-2" />
                      <div className="text-white font-bold text-lg">#3</div>
                    </div>
                  </div>
                  <Avatar className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 h-16 w-16 border-4 border-background">
                    <AvatarFallback className="text-lg font-bold bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                      {getInitials(topPerformers[2]?.name || '')}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="mt-6">
                  <h3 className="font-bold text-lg">{topPerformers[2]?.name}</h3>
                  <p className="text-muted-foreground text-sm">@{topPerformers[2]?.username}</p>
                  <p className="text-xl font-bold text-primary mt-2">{topPerformers[2]?.points} pts</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your Rank */}
        {currentUserRank && (
          <Card className="border-primary/50 bg-primary/5 hover-glow-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Your Rank
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-primary/20 rounded-lg">
                    <span className="text-lg font-bold text-primary">#{currentUserRank.rank}</span>
                  </div>
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getInitials(currentUserRank.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{currentUserRank.name}</h3>
                    <p className="text-sm text-muted-foreground">@{currentUserRank.username}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">{currentUserRank.points}</div>
                  <p className="text-sm text-muted-foreground">points</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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
                    placeholder="Search users..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {['All Time', 'This Month', 'This Week'].map((period) => (
                  <Button
                    key={period}
                    variant={timeFrame === period ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeFrame(period)}
                  >
                    {period}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Full Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Full Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredUsers.map((user) => (
                <div
                  key={user.rank}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:bg-muted/50 ${
                    user.isCurrentUser ? 'bg-primary/10 border border-primary/20' : 'bg-muted/20'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12">
                      {getRankIcon(user.rank)}
                    </div>
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className={user.isCurrentUser ? 'bg-primary text-primary-foreground' : ''}>
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{user.name}</h3>
                        {user.isCurrentUser && (
                          <Badge variant="secondary" className="text-xs">You</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                      <Badge className={`text-xs mt-1 ${getBadgeColor(user.badge)}`}>
                        {user.badge}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-bold text-lg">{user.points}</div>
                        <div className="text-muted-foreground text-xs">Points</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold">{user.problemsSolved}</div>
                        <div className="text-muted-foreground text-xs">Solved</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold">{user.accuracy}%</div>
                        <div className="text-muted-foreground text-xs">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center gap-1 justify-center">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="font-bold">{user.streak}</span>
                        </div>
                        <div className="text-muted-foreground text-xs">Streak</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}