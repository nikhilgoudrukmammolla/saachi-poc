"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { TrendingUp } from "lucide-react";
import { Badge } from "../ui/badge";

export function IpoCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [ipoData, setIpoData] = useState<Record<string, any[]>>({
    upcoming: [],
    active: [],
    listed: [],
    closed: [],
  });
  const [trendingData, setTrendingData] = useState<Record<string, any[]>>({
    top_gainers: [],
    top_losers: [],
  });
  const [loading, setLoading] = useState(false);
  const [loadingTrending, setLoadingTrending] = useState(false);
  const [activeTab, setActiveTab] = useState("active");
  const [trendingTab, setTrendingTab] = useState("top_gainers");
  const [isOpenTrending, setIsOpenTrending] = useState(false);

  const categories = ["upcoming", "active", "listed", "closed"];
  const trendingCategories = ["top_gainers", "top_losers"];

  const fetchIpoData = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://stock.indianapi.in/ipo", {
        headers: { "X-Api-Key": process.env.NEXT_PUBLIC_INDIAN_API_KEY },
      });
      const data = await res.json();
      setIpoData({
        upcoming: data.upcoming || [],
        active: data.active || [],
        listed: data.listed || [],
        closed: data.closed || [],
      });
      setActiveTab("active");
    } catch (err) {
      console.error("Error fetching IPOs:", err);
      setIpoData({ upcoming: [], active: [], listed: [], closed: [] });
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingStocks = async () => {
    setLoadingTrending(true);
    try {
      const res = await fetch("https://stock.indianapi.in/trending", {
        headers: { "X-Api-Key": process.env.NEXT_PUBLIC_INDIAN_API_KEY },
      });
      const data = await res.json();
      setTrendingData({
        top_gainers: data.trending_stocks?.top_gainers || [],
        top_losers: data.trending_stocks?.top_losers || [],
      });
      setTrendingTab("top_gainers");
    } catch (err) {
      console.error("Error fetching trending stocks:", err);
      setTrendingData({ top_gainers: [], top_losers: [] });
    } finally {
      setLoadingTrending(false);
    }
  };

  const handleClick = () => {
    setIsOpen(true);
    fetchIpoData();
  };

  const handleTrendingClick = () => {
    setIsOpenTrending(true);
    fetchTrendingStocks();
  };

  // Modal wrapper
  const ModalWrapper = ({
    children,
    close,
  }: {
    children: React.ReactNode;
    close: () => void;
  }) => (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/70 z-50"
      onClick={close}
    >
      <div
        className="bg-gray-900 rounded-lg w-11/12 md:w-full max-h-[80vh]  p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <Button variant="outline" onClick={handleClick}>
          Show IPOs
        </Button>
        <Button variant="outline" onClick={handleTrendingClick}>
          Show Trending Stocks
        </Button>
      </div>

      {/* IPO Modal */}
      {isOpen && (
        <ModalWrapper close={() => setIsOpen(false)}>
        <div className="flex items-center justify-between border-b border-gray-700 pb-3 mb-4 sticky top-0 bg-gray-900 z-10">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-green-400" /> 
          IPOs
        </h2>
        <button
          onClick={() => setIsOpen(false)}
          className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white transition"
        >
          ✕
        </button>
      </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b border-gray-700">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`px-3 py-1 font-semibold border-b-2 ${activeTab === cat
                    ? "border-blue-500 text-blue-400"
                    : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                onClick={() => setActiveTab(cat)}
              >
                {cat} ({ipoData[cat]?.length || 0})
              </button>
            ))}
          </div>

          {/* Tab content */}
          {loading ? (
            <p className="text-gray-400 animate-pulse">Loading IPOs...</p>
          ) : ipoData[activeTab]?.length > 0 ? (
            <div className="space-y-4">
              {ipoData[activeTab].map((ipo, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-gray-700 bg-gray-800/50 p-4 shadow-sm hover:bg-gray-800 transition"
                >
                  {/* Header */}
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-white text-lg">
                      {ipo.name} <span className="text-gray-400 text-sm">({ipo.symbol})</span>
                    </span>
                    <Badge
                      className={`text-xs px-2 py-0.5 capitalize ${ipo.status === "active"
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : ipo.status === "closed"
                            ? "bg-red-500/20 text-red-400 border-red-500/30"
                            : ipo.status === "listed"
                              ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                        }`}
                      variant="outline"
                    >
                      {ipo.status}
                    </Badge>
                  </div>

                  {/* Bidding */}
                  <div className="text-sm text-gray-300 mb-1">
                    <span className="font-medium text-gray-200">Bidding:</span>{" "}
                    <span className="italic inline-flex">
                      {ipo.bidding_start_date} → {ipo.bidding_end_date}
                    </span>
                  </div>

                  {/* Lot & Price */}
                  <div className="text-sm text-gray-300 mb-1">
                    <span className="font-medium text-blue-300">Lot Size:</span>{" "}
                    {ipo.lot_size},{" "}
                    <span className="font-medium text-orange-300">Price:</span>{" "}
                    {ipo.min_price} - {ipo.max_price}
                  </div>

                  {/* Investment */}
                  {ipo.lot_size && ipo.max_price && (
                    <div className="text-sm font-semibold text-green-400 mb-1">
                      Investment: ₹{ipo.max_price * ipo.lot_size} – ₹
                      {ipo.max_price * ipo.lot_size * 2}
                    </div>
                  )}

                  {/* Listing Date */}
                  {ipo.listing_date && (
                    <div className="text-sm text-gray-400 mb-1">
                      <span className="font-medium">Listing Date:</span> {ipo.listing_date}
                    </div>
                  )}

                  {/* Document Link */}
                  {ipo.document_url && (
                    <a
                      href={ipo.document_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-blue-400 underline hover:text-blue-300"
                    >
                      View Document
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No {activeTab} IPOs.</p>
          )}


          <div className="mt-4 text-right">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </div>
        </ModalWrapper>
      )}

      {/* Trending Stocks Modal */}
{isOpenTrending && (
  <ModalWrapper close={() => setIsOpenTrending(false)}>
    <div className="flex flex-col h-[80vh]">
      {/* Fixed Header */}
      <div className="flex items-center justify-between border-b border-gray-700 pb-3 mb-4 sticky top-0 bg-gray-900 z-10">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <TrendingUp className="h-6 w-6 text-green-400" /> 
          Trending Stocks
        </h2>
        <button
          onClick={() => setIsOpenTrending(false)}
          className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white transition"
        >
          ✕
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-4 border-b border-gray-700 overflow-x-auto scrollbar-hide sticky top-[3.25rem] bg-gray-900 z-10">
        {trendingCategories.map((cat) => (
          <button
            key={cat}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors duration-200 ${
              trendingTab === cat
                ? "bg-green-500/20 text-green-400 border-b-2 border-green-400"
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
            }`}
            onClick={() => setTrendingTab(cat)}
          >
            {cat.replace(/_/g, " ")}{" "}
            <span className="ml-1 text-xs text-gray-400">
              ({trendingData[cat]?.length || 0})
            </span>
          </button>
        ))}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pr-1">
        {loadingTrending ? (
          <p className="text-gray-400 animate-pulse">Loading Trending Stocks...</p>
        ) : trendingData[trendingTab]?.length > 0 ? (
          <div className="space-y-4">
            {trendingData[trendingTab].map((stock, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-gray-900/40 border border-gray-700 hover:bg-gray-800/50 transition"
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg text-white">
                    {stock.company_name}{" "}
                    <span className="text-sm text-gray-400">({stock.ric})</span>
                  </span>
                  <span
                    className={`px-2 py-1 text-xs rounded-md font-semibold ${
                      stock.overall_rating >= 4
                        ? "bg-green-500/20 text-green-400"
                        : stock.overall_rating >= 2
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {stock.overall_rating}
                  </span>
                </div>

                {/* Price Info */}
                <p className="text-sm text-gray-300">
                  <span className="font-semibold text-blue-400">Price:</span>{" "}
                  ₹{stock.price} |{" "}
                  <span
                    className={`font-semibold ${
                      stock.net_change >= 0
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {stock.net_change} ({stock.percent_change}%)
                  </span>
                </p>

                {/* High Low Volume */}
                <p className="text-sm text-gray-400 mt-1">
                  High: <span className="text-gray-200">{stock.high}</span>, Low:{" "}
                  <span className="text-gray-200">{stock.low}</span>, Volume:{" "}
                  <span className="text-gray-200">{stock.volume}</span>
                </p>

                {/* Trends */}
                <p className="text-sm mt-2">
                  <span className="text-green-400 font-medium">
                    Short Term:
                  </span>{" "}
                  {stock.short_term_trends},{" "}
                  <span className="text-yellow-400 font-medium">
                    Long Term:
                  </span>{" "}
                  {stock.long_term_trends}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">
            No {trendingTab.replace(/_/g, " ")} stocks.
          </p>
        )}
      </div>
    </div>
  </ModalWrapper>
)}


    </div>
  );
}
