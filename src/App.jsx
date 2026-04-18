import { useEffect, useState } from 'react';
import _ from 'lodash';
import './App.css';

function App() {
  const [articles, setArticles] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        const response = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
        const storyIds = await response.json();
        const stories = [];
        // Anti-pattern: sequential fetching in a loop causing network waterfall
        for (const id of storyIds.slice(0, 500)) {
          const storyResp = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
          const storyData = await storyResp.json();
          if (storyData) {
            stories.push(storyData);
          }
        }
        setArticles(stories);
      } catch (error) {
        console.error("Error fetching stories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStories();
  }, []);

  const handleSort = () => {
    // Anti-pattern: importing full lodash just for _.sortBy
    const sorted = _.sortBy(articles, 'score').reverse();
    setArticles(sorted);
  };

  const handleFilterChange = (e) => {
    // Anti-pattern: synchronous state update tied to input traversing the entire list
    setFilterText(e.target.value);
  };

  const filteredArticles = articles.filter(article => 
    article.title && article.title.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="container">
      {/* Anti-pattern: massive unoptimized image without width/height attributes resulting in CLS and poor LCP */}
      <img src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&q=100&w=8000" alt="News Hero Unoptimized" />
      
      <h1>HackerNews Top 500 Slow App</h1>
      
      <div className="controls">
        <input 
          type="text" 
          value={filterText} 
          onChange={handleFilterChange} 
          placeholder="Filter by title... (Typing will be very laggy)"
        />
        <button onClick={handleSort}>Sort by Score</button>
      </div>

      {loading ? (
        <div className="loading">Loading 500 items sequentially... please wait as this network waterfall takes very long!</div>
      ) : (
        <ul className="article-list">
          {/* Anti-pattern: No virtual list, rendering all items to the DOM */}
          {filteredArticles.map(article => {
            // Anti-pattern: expensive inline date computation on every render for every item
            const formattedDate = new Date(article.time * 1000).toLocaleString('en-US', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
              hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3
            });

            return (
              <li key={article.id} className="article-item">
                <h2><a href={article.url} target="_blank" rel="noreferrer">{article.title}</a></h2>
                <p>Score: {article.score} | By: {article.by}</p>
                <p>Date: {formattedDate}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default App;
