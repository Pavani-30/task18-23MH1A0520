import React, { useEffect, useState, useMemo, useCallback, useRef, Suspense } from 'react';
import { useDebounce } from 'use-debounce';
import { useVirtualizer } from '@tanstack/react-virtual';
import sortBy from 'lodash/sortBy';

import './App.css';

// 1. Code Splitting: Lazy load the modal component
const LazyModal = React.lazy(() => import('./LazyModal'));

// 2. Date Formatter Instance outside render to save extremely expensive instantiation overhead
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  hour: '2-digit', minute: '2-digit', second: '2-digit'
});

// 3. React.memo to completely bypass re-renders if props haven't altered.
const ArticleItem = React.memo(({ article, style, onOpenModal }) => {
  return (
    <div style={style} className="article-item-wrapper" data-testid="article-item">
      <div className="article-item">
        <h2><a href={article.url} target="_blank" rel="noreferrer">{article.title}</a></h2>
        <p>Score: {article.score} | By: {article.by}</p>
        <p>Date: {dateFormatter.format(new Date(article.time * 1000))}</p>
        <button onClick={() => onOpenModal(`Full content for: ${article.title}`)}>Read Summary</button>
      </div>
    </div>
  );
});

function App() {
  const [articles, setArticles] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalData, setModalData] = useState({ isOpen: false, content: '' });
  
  // Debounce input to protect Main Thread interactions (INP)
  const [debouncedFilterText] = useDebounce(filterText, 300);

  // TanStack Virtualizer parent reference
  const parentRef = useRef();

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        const response = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
        const storyIds = await response.json();
        
        // 4. Parallel Requests to demolish the Network Waterfall delay
        const top500Ids = storyIds.slice(0, 500);
        const storyPromises = top500Ids.map(id => fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(res => res.json()));
        
        const rawStories = await Promise.all(storyPromises);
        const processedStories = rawStories.filter(Boolean);

        setArticles(processedStories);
      } catch (error) {
        console.error("Error fetching stories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStories();
  }, []);

  const handleSort = useCallback(() => {
    // 5. Cherry-picked Lodash method for reducing bundle size substantially
    setArticles(currentArticles => {
      return sortBy(currentArticles, 'score').reverse();
    });
  }, []);

  const handleFilterChange = (e) => {
    setFilterText(e.target.value);
  };

  const handleOpenModal = useCallback((content) => {
    setModalData({ isOpen: true, content });
  }, []);

  // Compute filtering asynchronously tied to debounced state
  const filteredArticles = useMemo(() => {
    if (!debouncedFilterText) return articles;
    const lowercasedFilter = debouncedFilterText.toLowerCase();
    return articles.filter(article => 
      article.title && article.title.toLowerCase().includes(lowercasedFilter)
    );
  }, [articles, debouncedFilterText]);

  // 6. TanStack List Virtualization
  const rowVirtualizer = useVirtualizer({
    count: filteredArticles.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 160,
    overscan: 5,
  });

  return (
    <div className="container">
      {/* 7. LCP/CLS Fixes applied to Hero Image (explicit dimensions, optimized fetch, srcSet logic) */}
      <div className="hero-container">
        <picture>
          <source srcSet="https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&fm=webp&q=80&w=800" type="image/webp" />
          <img 
            data-testid="hero-image"
            src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&q=80&w=800"
            srcSet="https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&q=80&w=400 400w, https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&q=80&w=800 800w"
            sizes="(max-width: 600px) 400px, 800px"
            alt="News Hero Optimized via Unsplash" 
            width="800"
            height="200"
            fetchpriority="high"
            className="hero-image"
          />
        </picture>
      </div>
      
      <h1>HackerNews Top 500 (Optimized)</h1>
      
      <div className="controls">
        <input 
          type="text" 
          value={filterText} 
          onChange={handleFilterChange} 
          placeholder="Filter by title..."
        />
        <button onClick={handleSort}>Sort by Score</button>
      </div>

      {loading ? (
        <div className="loading">Fetching data concurrently... Please wait.</div>
      ) : (
        <div 
          ref={parentRef} 
          className="article-list-container" 
          style={{ height: '600px', overflow: 'auto' }}
          data-testid="article-list"
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => (
              <ArticleItem 
                key={virtualRow.index}
                article={filteredArticles[virtualRow.index]} 
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                onOpenModal={handleOpenModal}
              />
            ))}
          </div>
        </div>
      )}

      {/* Code Splitting via React Suspense */}
      <Suspense fallback={<div>Loading Modal Component...</div>}>
        <LazyModal 
          isOpen={modalData.isOpen} 
          content={modalData.content} 
          onClose={() => setModalData({ isOpen: false, content: '' })} 
        />
      </Suspense>
    </div>
  );
}

export default App;
