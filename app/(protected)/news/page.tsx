"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Globe, TrendingUp, Briefcase, Heart, Cpu, Loader2 } from "lucide-react";

// News item type
interface NewsItem {
  id: string;
  title: string;
  link: string;
  category: string;
  source: string;
  pubDate: string;
  trending?: boolean;
}

// Map categories to Google News RSS feeds
const feeds: Record<string, string> = {
  all: "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en",
  general: "https://news.google.com/rss/headlines/section/topic/NATION.en_in/India?hl=en-IN&gl=IN&ceid=IN:en",
  stocks: "https://news.google.com/rss/search?q=stock+market&hl=en-IN&gl=IN&ceid=IN:en",
  technology: "https://news.google.com/rss/search?q=technology&hl=en-IN&gl=IN&ceid=IN:en",
  health: "https://news.google.com/rss/search?q=health&hl=en-IN&gl=IN&ceid=IN:en",
  Telangana: "https://news.google.com/rss/search?q=Telangana&hl=en-IN&gl=IN&ceid=IN:en",
  World: "https://news.google.com/rss?hl=en&gl=US&ceid=US:en",
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "technology":
      return <Cpu className="h-4 w-4" />;
    case "stocks":
      return <TrendingUp className="h-4 w-4" />;
    case "general":
      return <Globe className="h-4 w-4" />;
    case "business":
      return <Briefcase className="h-4 w-4" />;
    case "health":
      return <Heart className="h-4 w-4" />;
    case "India":
    case "World":
      return <Globe className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
};

export default function News() {
  const [activeTab, setActiveTab] = useState("all");
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch news whenever tab changes
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const rssUrl = feeds[activeTab] || feeds.all;

        // Use rss2json API to bypass CORS
        const res = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`
        );
        const data = await res.json();

        const mapped: NewsItem[] = data.items.map((item: any, index: number) => ({
          id: `${activeTab}-${index}`,
          title: item.title,
          link: item.link,
          category: activeTab,
          source: item.author || data.feed?.title || "Unknown",
          pubDate: new Date(item.pubDate).toLocaleString(),
          trending: index < 2, // mark first 2 as trending
        }));

        setNewsItems(mapped);
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [activeTab]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-xl font-semibold gradient-text">News Feed</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="glass-card flex-wrap">
          {Object.keys(feeds).map((key) => (
            <TabsTrigger key={key} value={key} className="capitalize">
              {key}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {newsItems.length > 0 ? (
                newsItems.map((item) => (
                  <Card
                    key={item.id}
                    className="glass-card hover:scale-[1.02] transition-transform cursor-pointer"
                    onClick={() => window.open(item.link, "_blank")}
                  >
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg font-display line-clamp-2">
                          {item.title}
                        </CardTitle>
                        {item.trending && (
                          <Badge variant="default" className="bg-primary/20 text-primary">
                            Trending
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center space-x-2">
                          {getCategoryIcon(item.category)}
                          <span>{item.source}</span>
                        </div>
                        <span>{item.pubDate}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-sm text-muted-foreground py-6">
                  No news available
                </p>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
