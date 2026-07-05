import React, { useState } from 'react';
import { Award, Users, MessagesSquare, Sparkles, Flame, CheckCircle, ArrowRight } from 'lucide-react';
import { Card, Button, Badge } from '../UI';
import { ChallengeItem, Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

interface Post {
  id: string;
  author: string;
  avatar: string;
  content: string;
  likes: number;
  replies: number;
}

interface CommunityProps {
  lang: Language;
}

export const Community: React.FC<CommunityProps> = ({ lang }) => {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([
    { id: 'c1', title: 'Zero-Waste Kitchen', description: 'Compost 100% of organic vegetable trimmings and coffee grounds for 7 straight days.', participants: 421, points: 300, progress: 40, daysLeft: 3, joined: true },
    { id: 'c2', title: 'Plastic Detox Week', description: 'Log no single-use PET bottles or polythene carriers. Switch to organic cotton bags.', participants: 812, points: 500, progress: 0, daysLeft: 6, joined: false },
    { id: 'c3', title: 'E-Waste Recovery Hunt', description: 'Collect and bundle 3 or more spent consumer battery cells or broken cables for pickup.', participants: 198, points: 250, progress: 0, daysLeft: 12, joined: false }
  ]);

  const [posts, setPosts] = useState<Post[]>([
    { id: 'p1', author: 'Aarav Sharma', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80', content: 'Harvested my very first organic tomato crop grown strictly inside the EcoWise coffee compost substrate! The soil nitrogen quality is unbelievable.', likes: 42, replies: 6 },
    { id: 'p2', author: 'Elena Dubois', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80', content: 'Successfully upcycled two split vintage cotton jeans into high-capacity shopping bags. It feels great postponing textile waste landfill loading.', likes: 28, replies: 3 }
  ]);

  const [leaderboard, setLeaderboard] = useState([
    { rank: 1, name: 'Siddharth Roy', xp: '4,820', items: 56 },
    { rank: 2, name: 'Riya Sen', xp: '4,100', items: 48 },
    { rank: 3, name: 'Jean Dupont', xp: '3,950', items: 42 },
    { rank: 4, name: 'You', xp: '2,240', items: 18, isUser: true }
  ]);

  const handleJoinToggle = (id: string) => {
    setChallenges(prev => prev.map(c => {
      if (c.id === id) {
        const newJoined = !c.joined;
        return {
          ...c,
          joined: newJoined,
          participants: newJoined ? c.participants + 1 : c.participants - 1,
          progress: newJoined ? 10 : 0
        };
      }
      return c;
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto">
      
      {/* Challenges & Forums Column */}
      <div className="lg:col-span-8 space-y-6 text-left">
        
        {/* Active Challenges */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              <Translate lang={lang}>Circular Challenges</Translate>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((challenge) => (
              <Card key={challenge.id} className="relative overflow-hidden flex flex-col justify-between border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex justify-between items-start">
                    <Badge variant={challenge.joined ? 'success' : 'neutral'}>
                      {challenge.joined ? (
                        <Translate lang={lang}>Active</Translate>
                      ) : (
                        <span>{challenge.daysLeft} <Translate lang={lang}>days left</Translate></span>
                      )}
                    </Badge>
                    <span className="text-[10px] text-slate-400 font-bold font-mono">+{challenge.points} XP</span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white font-display mt-3">
                    <Translate lang={lang}>{challenge.title}</Translate>
                  </h4>
                  <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 leading-relaxed">
                    <Translate lang={lang}>{challenge.description}</Translate>
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  {challenge.joined && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-semibold">
                        <span className="text-slate-400"><Translate lang={lang}>Challenge Completion</Translate></span>
                        <span className="text-eco-600 dark:text-eco-400">{challenge.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-eco-500 h-full rounded-full" style={{ width: `${challenge.progress}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-900/40">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      <Users className="w-3.5 h-3.5" />
                      {challenge.participants.toLocaleString()} <Translate lang={lang}>joined</Translate>
                    </span>
                    
                    <Button 
                      variant={challenge.joined ? 'outline' : 'primary'} 
                      size="sm"
                      onClick={() => handleJoinToggle(challenge.id)}
                    >
                      {challenge.joined ? <Translate lang={lang}>Joined</Translate> : <Translate lang={lang}>Join Challenge</Translate>}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Community Forum */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MessagesSquare className="w-5 h-5 text-eco-600" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              <Translate lang={lang}>Discussion Boards</Translate>
            </h3>
          </div>

          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id} hoverEffect={false} className="border border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <img src={post.avatar} alt={post.author} className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-100 dark:border-slate-900" />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white font-display">{post.author}</span>
                      <span className="text-[10px] text-slate-400 font-mono"><Translate lang={lang}>2h ago</Translate></span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <Translate lang={lang}>{post.content}</Translate>
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-900/40 flex gap-4 text-[10px] font-mono text-slate-400">
                  <button className="hover:text-eco-600 transition cursor-pointer">👍 {post.likes} <Translate lang={lang}>Likes</Translate></button>
                  <button className="hover:text-eco-600 transition cursor-pointer">💬 {post.replies} <Translate lang={lang}>Replies</Translate></button>
                </div>
              </Card>
            ))}
          </div>
        </div>

      </div>

      {/* Leaderboard Column */}
      <div className="lg:col-span-4 text-left space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
            <Translate lang={lang}>District Leaderboard</Translate>
          </h3>
        </div>

        <Card hoverEffect={false} className="divide-y divide-slate-100 dark:divide-slate-900/80 border border-slate-200 dark:border-slate-800">
          <div className="pb-3 text-xs text-slate-400 font-semibold uppercase tracking-wider flex justify-between font-mono">
            <span><Translate lang={lang}>Rank & Name</Translate></span>
            <span><Translate lang={lang}>Segregated XP</Translate></span>
          </div>

          {leaderboard.map((user) => (
            <div 
              key={user.rank} 
              className={`py-3.5 flex items-center justify-between transition-colors
                ${user.isUser ? 'bg-eco-500/10 dark:bg-eco-950/20 px-3 -mx-3 rounded-xl border border-eco-500/15' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center font-mono
                  ${user.rank === 1 ? 'bg-amber-500 text-white shadow-sm' : user.rank === 2 ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' : user.rank === 3 ? 'bg-orange-300 text-orange-950' : 'text-slate-400'}`}>
                  {user.rank}
                </span>
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white font-display flex items-center gap-1">
                    <span>{user.isUser ? <Translate lang={lang}>You</Translate> : user.name}</span>
                    {user.isUser && <Badge variant="success"><Translate lang={lang}>You</Translate></Badge>}
                  </h5>
                  <span className="text-[10px] text-slate-450 font-mono">
                    {user.items} <Translate lang={lang}>items segregating</Translate>
                  </span>
                </div>
              </div>
              <strong className="text-xs font-bold font-mono text-eco-500 dark:text-eco-400">{user.xp} XP</strong>
            </div>
          ))}
        </Card>
      </div>

    </div>
  );
};
