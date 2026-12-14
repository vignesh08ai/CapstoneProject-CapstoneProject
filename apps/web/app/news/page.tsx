"use client";

import { useMemo, useState } from "react";
import DemoShell from "../components/demo-shell";

const categories = ["All", "News", "Match preview", "Pitch report", "Analysis"];
const articles = [
  {
    category: "News",
    title: "Meteors hold their nerve in a fictional last-over finish",
    excerpt: "A sample match report showing how match results and key moments will appear in the editorial feed.",
    author: "Demo Editorial Desk",
    published: "Today · 4:15 PM",
    readTime: "3 min read",
  },
  {
    category: "Match preview",
    title: "Panthers and Knights prepare for a sample league clash",
    excerpt: "A preview card with team context, start time, and editorial summary for an upcoming demo fixture.",
    author: "Demo Editorial Desk",
    published: "Today · 11:00 AM",
    readTime: "4 min read",
  },
  {
    category: "Pitch report",
    title: "Sample Ground expected to reward patient batting",
    excerpt: "A fictional pitch note illustrating where venue and conditions coverage will be presented.",
    author: "Demo Ground Reporter",
    published: "Yesterday · 6:20 PM",
    readTime: "2 min read",
  },
  {
    category: "Analysis",
    title: "How the Cyclones built pressure through the middle overs",
    excerpt: "A sample analytical piece about field settings, bowling changes, and run-rate control.",
    author: "Demo Analysis Team",
    published: "Yesterday · 3:40 PM",
    readTime: "5 min read",
  },
];

export default function NewsPage() {
  const [category, setCategory] = useState("All");
  const visibleArticles = useMemo(
    () => category === "All" ? articles : articles.filter((article) => article.category === category),
    [category],
  );

  return (
    <DemoShell>
      <section className="page-title-row">
        <div>
          <p className="eyebrow">EDITORIAL & MULTIMEDIA</p>
          <h1>Cricket news</h1>
          <p className="section-intro">Browse sample reports, previews, pitch notes, and analysis.</p>
        </div>
        <span className="demo-tag">SAMPLE ARTICLES</span>
      </section>

      <section className="panel" aria-labelledby="feed-heading">
        <div className="section-heading">
          <div><p className="eyebrow">THE LATEST</p><h2 id="feed-heading">From the demo desk</h2></div>
          <span className="update-label">All stories are fictional</span>
        </div>

        <div className="category-tabs" role="group" aria-label="Filter articles by category">
          {categories.map((item) => (
            <button
              className={`category-button ${category === item ? "selected" : ""}`}
              key={item}
              onClick={() => setCategory(item)}
              type="button"
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="article-list" aria-live="polite">
          {visibleArticles.map((article) => (
            <article className="article-card" key={article.title}>
              <div className="article-illustration" aria-hidden="true"><span>DEMO</span></div>
              <div className="article-content">
                <span className="article-category">{article.category}</span>
                <h2>{article.title}</h2>
                <p>{article.excerpt}</p>
                <div className="article-meta">
                  <span>{article.author}</span><span>{article.published}</span><span>{article.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </DemoShell>
  );
}
