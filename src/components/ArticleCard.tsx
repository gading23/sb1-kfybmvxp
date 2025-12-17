import { Eye, Calendar } from 'lucide-react';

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

interface ArticleCardProps {
  article: Article;
  onNavigate: (view: string, articleSlug?: string) => void;
}

export function ArticleCard({ article, onNavigate }: ArticleCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getExcerpt = (content: string, maxLength: number = 150) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  };

  return (
    <article className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div
        className="h-48 bg-gradient-to-br from-blue-500 to-blue-600 cursor-pointer"
        onClick={() => onNavigate('article', article.slug)}
      >
        {article.thumbnail && (
          <img
            src={article.thumbnail}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <div className="p-6">
        {article.categories && (
          <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-full mb-3">
            {article.categories.name}
          </span>
        )}

        <h3
          className="text-xl font-bold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer transition"
          onClick={() => onNavigate('article', article.slug)}
        >
          {article.title}
        </h3>

        <p className="text-gray-600 mb-4 leading-relaxed">
          {getExcerpt(article.content)}
        </p>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(article.created_at)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{article.views}</span>
            </div>
          </div>

          {article.profiles && (
            <span className="text-gray-700 font-medium">{article.profiles.name}</span>
          )}
        </div>

        <button
          onClick={() => onNavigate('article', article.slug)}
          className="mt-4 w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Baca Selengkapnya
        </button>
      </div>
    </article>
  );
}
