import axios from 'axios';

interface NewsArticle {
  title: string;
  description: string;
}

interface NewsApiResponse {
  articles: NewsArticle[];
}

export async function fetchNews(): Promise<NewsArticle[]> {
  const res = await axios.get<NewsApiResponse>(
    `https://newsapi.org/v2/everything?q=stock&apiKey=${process.env.NEWS_API_KEY}`,
  );

  console.log('NewsAPI status:', res.status);

  return res.data.articles;
}
