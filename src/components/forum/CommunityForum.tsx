import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ForumPost, ForumCategory } from '../../types';
import { 
  MessageSquare, 
  Heart, 
  Send, 
  Pin, 
  Sparkles, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Crown, 
  Filter,
  MessageCircle,
  Coins
} from 'lucide-react';
import { formatCurrency } from '../../utils/claimCalculator';

interface CommunityForumProps {
  onOpenAuth: () => void;
}

export const CommunityForum: React.FC<CommunityForumProps> = ({ onOpenAuth }) => {
  const { 
    forumPosts, 
    currentUser, 
    isAdmin, 
    addForumPost, 
    likeForumPost, 
    addForumComment, 
    deleteForumPost 
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<ForumCategory>('proof');
  const [newProofAmount, setNewProofAmount] = useState('');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const categories: { id: string; label: string; icon: string }[] = [
    { id: 'all', label: 'All Discussions', icon: '💬' },
    { id: 'proof', label: '🎉 Payment Proofs', icon: '🎉' },
    { id: 'vip', label: '💎 VIP Lounge', icon: '💎' },
    { id: 'strategy', label: '💡 Growth & Referrals', icon: '💡' },
    { id: 'announcement', label: '📢 Announcements', icon: '📢' },
  ];

  const filteredPosts = forumPosts.filter(post => {
    if (activeCategory === 'all') return true;
    return post.category === activeCategory;
  });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!newTitle.trim() || !newContent.trim()) return;

    const proofNum = newProofAmount ? parseFloat(newProofAmount) : undefined;
    addForumPost(newTitle.trim(), newContent.trim(), newCategory, proofNum);
    
    // Reset
    setNewTitle('');
    setNewContent('');
    setNewProofAmount('');
    setShowCreateModal(false);
  };

  const handleSendComment = (postId: string) => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!commentText.trim()) return;

    addForumComment(postId, commentText.trim());
    setCommentText('');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Top Hero Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-950 border border-purple-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30 mb-2">
            <MessageSquare className="w-3.5 h-3.5" />
            Grand VIP Community & Proofs
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-display">
            Official Member Forum & Testimonials
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-md">
            Share your daily claim payouts, Telegram payment confirmations, and referral tips with fellow members.
          </p>
        </div>

        <button
          id="create-forum-post-btn"
          onClick={() => currentUser ? setShowCreateModal(true) : onOpenAuth()}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Post Proof / Message</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat.id}
            id={`forum-category-${cat.id}`}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
              activeCategory === cat.id
                ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border-slate-800'
            }`}
          >
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            No posts found in this category. Be the first to share!
          </div>
        ) : (
          filteredPosts.map(post => {
            const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;
            const isAuthor = currentUser?.id === post.userId;
            const canDelete = isAuthor || isAdmin;

            return (
              <div
                key={post.id}
                id={`forum-post-${post.id}`}
                className={`p-5 rounded-3xl border transition-all space-y-3.5 ${
                  post.isPinned
                    ? 'bg-gradient-to-b from-amber-950/20 via-slate-900 to-slate-950 border-amber-500/40 shadow-lg'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-750'
                }`}
              >
                {/* Post Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-700 flex items-center justify-center text-amber-400 font-bold text-sm">
                      {post.authorTier ? <Crown className="w-5 h-5 text-amber-400" /> : post.authorName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{post.authorName}</span>
                        {post.authorTier && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono font-bold uppercase border border-amber-500/30">
                            {post.authorTier} VIP
                          </span>
                        )}
                        {post.isPinned && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-bold uppercase flex items-center gap-0.5">
                            <Pin className="w-2.5 h-2.5" /> PINNED
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      onClick={() => deleteForumPost(post.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Delete post"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Proof Badge if verified */}
                {post.proofAmount && (
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-slate-950 border border-emerald-500/40 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-slate-200 font-semibold">Verified Payment / Claim Proof:</span>
                    </div>
                    <span className="font-black text-emerald-400 font-mono text-sm">
                      {formatCurrency(post.proofAmount)}
                    </span>
                  </div>
                )}

                {/* Title & Content */}
                <div>
                  <h3 className="text-sm font-bold text-white font-display">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>
                </div>

                {/* Footer Likes & Comments Count */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      id={`like-post-btn-${post.id}`}
                      onClick={() => currentUser ? likeForumPost(post.id) : onOpenAuth()}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl transition-colors ${
                        isLiked 
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
                      <span className="font-bold">{post.likes.length}</span>
                    </button>

                    <button
                      onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 text-slate-400 hover:text-white px-2.5 py-1 rounded-xl hover:bg-slate-800 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{post.comments.length} Comments</span>
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-500 uppercase font-mono">
                    #{post.category}
                  </span>
                </div>

                {/* Comments Accordion */}
                {activeCommentPostId === post.id && (
                  <div className="pt-3 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-150">
                    {post.comments.length > 0 && (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {post.comments.map(c => (
                          <div key={c.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-850 text-xs">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-bold text-amber-400">{c.authorName}</span>
                              <span className="text-slate-500 font-mono text-[10px]">
                                {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-slate-300">{c.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New Comment Input */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        placeholder="Write a comment..."
                        onKeyDown={e => e.key === 'Enter' && handleSendComment(post.id)}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        onClick={() => handleSendComment(post.id)}
                        className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 bg-gradient-to-r from-purple-950/50 to-slate-900 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Share with Grand VIP Community</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Category</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as ForumCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="proof">🎉 Payment / Claim Proof</option>
                  <option value="vip">💎 VIP Discussion</option>
                  <option value="strategy">💡 Strategy & Tips</option>
                  {isAdmin && <option value="announcement">📢 Official Announcement</option>}
                </select>
              </div>

              {newCategory === 'proof' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Proof Amount (Birr)</label>
                  <input
                    type="number"
                    value={newProofAmount}
                    onChange={e => setNewProofAmount(e.target.value)}
                    placeholder="e.g. 337.50 or 3500"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Post Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Claimed my Gold VIP daily reward smoothly!"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Content</label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="Share details of your experience, payout, or question..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25"
              >
                Publish to Forum
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
