import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ArticleDetail } from './components/ArticleDetail';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';

function AppContent() {
  const [currentView, setCurrentView] = useState('home');
  const [articleSlug, setArticleSlug] = useState('');
  const { loading } = useAuth();

  useEffect(() => {
    document.title = 'LitSpace - Platform Artikel dan Literasi Digital';
  }, []);

  const handleNavigate = (view: string, slug?: string) => {
    setCurrentView(view);
    if (slug) {
      setArticleSlug(slug);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (currentView === 'login') {
    return <Auth onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={handleNavigate} currentView={currentView} />

      {currentView === 'home' && (
        <HomePage onNavigate={handleNavigate} />
      )}

      {currentView === 'teknologi' && (
        <HomePage onNavigate={handleNavigate} categoryFilter="teknologi" />
      )}

      {currentView === 'pendidikan' && (
        <HomePage onNavigate={handleNavigate} categoryFilter="pendidikan" />
      )}

      {currentView === 'literasi' && (
        <HomePage onNavigate={handleNavigate} categoryFilter="literasi" />
      )}

      {currentView === 'article' && articleSlug && (
        <ArticleDetail slug={articleSlug} onNavigate={handleNavigate} />
      )}

      {currentView === 'profile' && (
        <Profile onNavigate={handleNavigate} />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
