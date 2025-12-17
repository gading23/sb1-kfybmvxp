import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArticleCard } from './ArticleCard';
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

interface HomePageProps {
  onNavigate: (view: string, articleSlug?: string) => void;
  categoryFilter?: string;
}

export function HomePage({ onNavigate, categoryFilter }: HomePageProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadArticles();
  }, [categoryFilter]);

  async function loadArticles() {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('articles')
        .select(`
          *,
          categories (name, slug),
          profiles (name)
        `)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (categoryFilter) {
        const { data: category } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', categoryFilter)
          .maybeSingle();

        if (category) {
          query = query.eq('category_id', category.id);
        }
      }

      const { data, error } = await query;

      if (error) throw error;
      setArticles(data || []);
    } catch (error) {
      console.error('Error loading articles:', error);
      setError('Gagal memuat artikel. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Selamat Datang di LitSpace
          </h1>
          <p className="text-xl md:text-2xl text-blue-100">
            Temukan Cara Hidup Lo!
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {categoryFilter
              ? `Artikel ${categoryFilter.charAt(0).toUpperCase() + categoryFilter.slice(1)}`
              : 'Berita & Artikel Terbaru'}
          </h2>
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              Belum ada artikel yang dipublikasikan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>
            Kontak:{' '}
            <a href="mailto:litspace@gmail.com" className="text-blue-400 hover:text-blue-300">
              litspace@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
