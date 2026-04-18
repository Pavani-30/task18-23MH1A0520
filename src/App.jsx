import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDebounce } from 'use-debounce';
import * as ReactWindow from 'react-window';
const List = ReactWindow.FixedSizeList;
import './App.css';

// 1. Memoized child component to prevent unnecessary re-renders of list items (Fixes INP issues)
const ArticleItem = React.memo(({ article, style }) => {
  return (
    <div style={style}>
      <div className="article-item">
        <h2><a href={article.url} target="_blank" rel="noreferrer">{article.title}</a></h2>
        <p>Score: {article.score} | By: {article.by}</p>
        {/* 2. Using the pre-computed date instead of re-computing every render */}
        <p>Date: {article.formattedDate}</p>
      </div>
    </div>
  );
});

function App() {
  const [articles, setArticles] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);
  
  // 3. Debounce the filter text to prevent UI blocking during typing (Fixes INP)
  const [debouncedFilterText] = useDebounce(filterText, 300);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        const response = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
        const storyIds = await response.json();
        
        // 4. Fix Network Waterfall: Fetch all stories concurrently using Promise.all
        const top500Ids = storyIds.slice(0, 500);
        const storyPromises = top500Ids.map(id => fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(res => res.json()));
        
        const rawStories = await Promise.all(storyPromises);
        
        // 5. Fix Expensive Rendering: Pre-compute expensive formatting operations once during data fetch
        const processedStories = rawStories.filter(Boolean).map(article => ({
          ...article,
          formattedDate: new Date(article.time * 1000).toLocaleString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
          })
        }));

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
    // 6. Fix Inefficient Lodash Import: Use native high-performance array sorting instead
    setArticles(currentArticles => {
      return [...currentArticles].sort((a, b) => b.score - a.score);
    });
  }, []);

  const handleFilterChange = (e) => {
    setFilterText(e.target.value);
  };

  // 7. Memoize the filtered list so we don't recalculate it if filter hasn't changed
  const filteredArticles = useMemo(() => {
    if (!debouncedFilterText) return articles;
    const lowercasedFilter = debouncedFilterText.toLowerCase();
    return articles.filter(article => 
      article.title && article.title.toLowerCase().includes(lowercasedFilter)
    );
  }, [articles, debouncedFilterText]);

  // Wrapper for Virtualized Row
  const Row = useCallback(({ index, style }) => {
    const article = filteredArticles[index];
    // Add some padding adjustment for the style height
    const adjustedStyle = {
      ...style,
      height: parseInt(style.height, 10) - 10, // Account for margin/padding between rows
      marginBottom: '10px'
    };
    return <ArticleItem article={article} style={adjustedStyle} />;
  }, [filteredArticles]);

  return (
    <div className="container">
      {/* 8. Fix LCP & CLS: Defined explicit dimensions, requested optimized image size, and added prioritized fetching */}
      <div className="hero-container">
        <img 
          src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&q=80&w=800" 
          alt="News Hero Optimized" 
          width="800"
          height="200"
          fetchpriority="high"
          className="hero-image"
        />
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
        <div className="article-list-container">
          {/* 9. Fix Slow List Rendering: Implement Windowing / Virtual List yielding incredible performance */}
          <List
            height={600}
            itemCount={filteredArticles.length}
            itemSize={130} // Render height per item
            width="100%"
          >
            {Row}
          </List>
        </div>
      )}
    </div>
  );
}

export default App;
