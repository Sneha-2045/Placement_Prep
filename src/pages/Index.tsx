import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Layout } from '@/components/layout/Layout';
import { 
  Code, 
  Trophy, 
  Users, 
  Zap, 
  ArrowRight, 
  CheckCircle,
  Star,
  Target
} from 'lucide-react';
import { useEffect } from 'react';
import Submissions from './Submissions';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

const features = [
  {
    icon: Code,
    title: 'Practice Coding',
    description: 'Solve algorithmic problems and improve your programming skills',
    color: 'text-primary'
  },
  {
    icon: Trophy,
    title: 'Compete & Rank',
    description: 'Climb the leaderboard and showcase your coding prowess',
    color: 'text-warning'
  },
  {
    icon: Users,
    title: 'Community',
    description: 'Learn from others and share your solutions',
    color: 'text-accent'
  },
  {
    icon: Zap,
    title: 'Real-time Judge',
    description: 'Get instant feedback on your code submissions',
    color: 'text-success'
  }
];

const stats = [
  { label: 'Active Users', value: '10K+', icon: Users },
  { label: 'Problems', value: '500+', icon: Target },
  { label: 'Solutions', value: '50K+', icon: CheckCircle },
  { label: 'Average Rating', value: '4.9', icon: Star }
];

export default function Index() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    if (token) {
      localStorage.setItem('token', token);
      navigate('/', { replace: true });
      return;
    }
  }, [location, navigate]);

  return (
    <Layout>
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold">
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    CodeCrush
                  </span>
                </h1>
                <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
                  Master algorithms, solve challenges, and crush your coding interviews
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link to="/signup">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="text-lg">
                  <Link to="/problems">
                    Browse Problems
                  </Link>
                </Button>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 animate-pulse" />
          <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </section>

        {/* Features Section */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Choose CodeCrush?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Everything you need to excel in competitive programming and technical interviews
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card key={index} className="hover-glow-primary transition-all duration-300 hover:scale-105">
                    <CardContent className="p-6 text-center space-y-4">
                      <div className={`mx-auto w-16 h-16 rounded-2xl bg-gradient-card flex items-center justify-center ${feature.color}`}>
                        <Icon className="h-8 w-8" />
                      </div>
                      <h3 className="text-xl font-semibold">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Join the Community
              </h2>
              <p className="text-xl text-muted-foreground">
                Thousands of developers are already improving their skills
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="hover-glow-primary">
                    <CardContent className="p-6 text-center space-y-2">
                      <Icon className="h-8 w-8 mx-auto text-primary" />
                      <div className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                        {stat.value}
                      </div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-primary text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold">
              Ready to Crush Your Next Interview?
            </h2>
            <p className="text-xl opacity-90">
              Join thousands of developers who have improved their coding skills with CodeCrush
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild className="text-lg">
                <Link to="/signup">
                  Start Coding Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg border-white text-white hover:bg-white hover:text-primary">
                <Link to="/login">
                  Sign In
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

