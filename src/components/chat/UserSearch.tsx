import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, MessageCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface User {
  user_id: string;
  username: string;
  display_name: string | null;
  is_online: boolean;
}

interface UserSearchProps {
  onClose: () => void;
  onConversationCreated: (conversationId: string) => void;
}

export const UserSearch = ({ onClose, onConversationCreated }: UserSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [creatingChat, setCreatingChat] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchUsers();
    } else {
      setUsers([]);
    }
  }, [searchQuery]);

  const searchUsers = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, is_online')
        .neq('user_id', user.id)
        .or(`username.ilike.%${searchQuery}%,display_name.ilike.%${searchQuery}%`)
        .limit(10);

      if (error) {
        throw error;
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error searching users:', error);
      toast({
        title: "Search failed",
        description: "Unable to search for users",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createOrFindConversation = async (otherUserId: string) => {
    if (!user) return;

    setCreatingChat(otherUserId);
    try {
      // First, check if conversation already exists
      const { data: existingConv } = await supabase
        .from('conversations')
        .select('id')
        .or(
          `and(user1_id.eq.${user.id},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${user.id})`
        )
        .maybeSingle();

      if (existingConv) {
        onConversationCreated(existingConv.id);
        return;
      }

      // Create new conversation
      // Ensure user1_id < user2_id for the constraint
      const [user1_id, user2_id] = [user.id, otherUserId].sort();

      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
          user1_id,
          user2_id,
          last_message: null,
          last_message_at: new Date().toISOString()
        })
        .select('id')
        .single();

      if (error) {
        throw error;
      }

      if (newConv) {
        onConversationCreated(newConv.id);
        toast({
          title: "Chat created",
          description: "You can now start messaging!"
        });
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Failed to create chat",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setCreatingChat(null);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Start a New Chat</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : users.length === 0 ? (
              searchQuery.length >= 2 ? (
                <p className="text-center text-muted-foreground py-4">No users found</p>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  Type at least 2 characters to search
                </p>
              )
            ) : (
              <div className="space-y-2">
                {users.map((searchUser) => (
                  <div
                    key={searchUser.user_id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-sm">
                            {searchUser.display_name?.[0]?.toUpperCase() || 
                             searchUser.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {searchUser.is_online && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border border-background"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {searchUser.display_name || searchUser.username}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          @{searchUser.username}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => createOrFindConversation(searchUser.user_id)}
                      disabled={creatingChat === searchUser.user_id}
                    >
                      {creatingChat === searchUser.user_id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                      ) : (
                        <MessageCircle className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};