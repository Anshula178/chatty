import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MessageCircle, Users, Zap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate('/chat');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="container max-w-4xl mx-auto px-4 text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Chatty
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Connect with friends instantly. Simple, fast, and secure messaging.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="flex flex-col items-center p-6 rounded-lg border border-border">
            <MessageCircle className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Instant Messaging</h3>
            <p className="text-muted-foreground text-center">
              Send and receive messages in real-time with your friends and family.
            </p>
          </div>
          
          <div className="flex flex-col items-center p-6 rounded-lg border border-border">
            <Users className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Connect Anyone</h3>
            <p className="text-muted-foreground text-center">
              Find and connect with people using their username. Start conversations easily.
            </p>
          </div>
          
          <div className="flex flex-col items-center p-6 rounded-lg border border-border">
            <Zap className="h-12 w-12 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Lightning Fast</h3>
            <p className="text-muted-foreground text-center">
              Experience blazing fast messaging with real-time updates and notifications.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            size="lg" 
            onClick={() => navigate('/auth')}
            className="text-lg px-8 py-3"
          >
            Get Started
          </Button>
          <p className="text-sm text-muted-foreground">
            Join thousands of users already chatting on Chatty
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
