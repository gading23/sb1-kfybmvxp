import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Eye, User, ArrowLeft, MessageCircle } from 'lucide-react';
import { Loader2 } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string | null;
  views: number;
  created_at: string;
  categories?: {
    name: string;
    slug: string;
  } | null;
  profiles?: {
    name: string;
  };
}

interface Comment {
  id: string;
  user_name: string;
  comment: string;
  created_at: string;
}

interface ArticleDetailProps {
  slug: string;
  onNavigate: (view: string) => void;
}

export function ArticleDetail({ slug, onNavigate }: ArticleDetailProps) {
  const { profile } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadArticle();
    loadComments();
    incrementViews();
  }, [slug]);

  async function loadArticle() {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select(`
          *,
          categories (name, slug),
          profiles (name)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (error) throw error;
      setArticle(data);
    } catch (error) {
      console.error('Error loading article:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadComments() {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('article_id', (await supabase
          .from('articles')
          .select('id')
          .eq('slug', slug)
          .maybeSingle()).data?.id || '')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  }

  async function incrementViews() {
    try {
      const { data: articleData } = await supabase
        .from('articles')
        .select('id, views')
        .eq('slug', slug)
        .maybeSingle();

      if (articleData) {
        await supabase
          .from('articles')
          .update({ views: articleData.views + 1 })
          .eq('id', articleData.id);
      }
    } catch (error) {
      console.error('Error incrementing views:', error);
    }
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !profile) return;

    setSubmitting(true);
    try {
      const { data: articleData } = await supabase
        .from('articles')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();

      if (!articleData) throw new Error('Article not found');

      const { error } = await supabase.from('comments').insert({
        article_id: articleData.id,
        user_id: profile.id,
        user_name: profile.name,
        comment: newComment.trim(),
      });

      if (error) throw error;

      setNewComment('');
      loadComments();
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setSubmitting(false);
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          Artikel tidak ditemukan.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Kembali</span>
        </button>

        <article className="bg-white rounded-xl shadow-lg overflow-hidden">
          {article.thumbnail && (
            <div className="h-96 overflow-hidden">
              <img
                src={article.thumbnail}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-8">
            {article.categories && (
              <span className="inline-block px-3 py-1 text-sm font-semibold text-blue-600 bg-blue-50 rounded-full mb-4">
                {article.categories.name}
              </span>
            )}

            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {article.title}
            </h1>

            <div className="flex items-center space-x-6 text-gray-600 mb-8 pb-8 border-b">
              {article.profiles && (
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{article.profiles.name}</span>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>{formatDate(article.created_at)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>{article.views} views</span>
              </div>
            </div>

            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {article.content}
              </p>
            </div>
          </div>
        </article>

        <section className="mt-8 bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <MessageCircle className="w-6 h-6" />
            <span>Komentar ({comments.length})</span>
          </h2>

          {profile ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Tulis komentar Anda..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
                disabled={submitting}
              />
              <button
                type="submit"
                disabled={submitting || !newComment.trim()}
                className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {submitting ? 'Mengirim...' : 'Kirim Komentar'}
              </button>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-600">
                Silakan{' '}
                <button
                  onClick={() => onNavigate('login')}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  masuk
                </button>{' '}
                untuk berkomentar.
              </p>
            </div>
          )}

          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="border-b pb-6 last:border-b-0">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{comment.user_name}</p>
                    <p className="text-sm text-gray-500">{formatDate(comment.created_at)}</p>
                  </div>
                </div>
                <p className="text-gray-700 ml-10">{comment.comment}</p>
              </div>
            ))}

            {comments.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                Belum ada komentar. Jadilah yang pertama!
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
