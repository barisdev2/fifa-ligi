"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

const PLAYERS = ["Barış", "Onur", "Umut", "Ali"];

export default function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [homePlayer, setHomePlayer] = useState(PLAYERS[0]);
  const [awayPlayer, setAwayPlayer] = useState(PLAYERS[1]);
  const [homeScore, setHomeScore] = useState("");
  const [awayScore, setAwayScore] = useState("");

  // 1. Verileri Çek
  const fetchMatches = async () => {
    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error("Hata:", error);
    else setMatches(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  // 2. Puan Durumunu Hesapla
  const standings = PLAYERS.map((player) => {
    let stats = { name: player, P: 0, O: 0, G: 0, B: 0, M: 0, AG: 0, YG: 0, Av: 0 };

    matches.forEach((match) => {
      let isHome = match.home_player === player;
      let isAway = match.away_player === player;

      if (isHome || isAway) {
        stats.O += 1;
        const myScore = isHome ? match.home_score : match.away_score;
        const oppScore = isHome ? match.away_score : match.home_score;

        stats.AG += myScore;
        stats.YG += oppScore;

        if (myScore > oppScore) {
          stats.G += 1;
          stats.P += 3;
        } else if (myScore === oppScore) {
          stats.B += 1;
          stats.P += 1;
        } else {
          stats.M += 1;
        }
      }
    });

    stats.Av = stats.AG - stats.YG;
    return stats;
  }).sort((a, b) => b.P - a.P || b.Av - a.Av); // Önce puana, sonra averaja göre sırala

  // 3. Maç Ekle
  const addMatch = async (e) => {
    e.preventDefault();
    if (homePlayer === awayPlayer) return alert("Kendisiyle maç yapamaz!");
    if (homeScore === "" || awayScore === "") return alert("Skor giriniz!");

    const { error } = await supabase.from("matches").insert([
      {
        home_player: homePlayer,
        away_player: awayPlayer,
        home_score: parseInt(homeScore),
        away_score: parseInt(awayScore),
      },
    ]);

    if (error) alert("Hata oluştu: " + error.message);
    else {
      // Formu temizle ve listeyi yenile
      setHomeScore("");
      setAwayScore("");
      fetchMatches();
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-4 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-8 text-emerald-400">🏆 FIFA Ligi</h1>

      {/* PUAN DURUMU */}
      <div className="bg-gray-800 rounded-xl p-4 shadow-lg mb-8 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Puan Durumu</h2>
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-400 uppercase bg-gray-700">
            <tr>
              <th className="px-3 py-3">Oyuncu</th>
              <th className="px-3 py-3">O</th>
              <th className="px-3 py-3">G</th>
              <th className="px-3 py-3">B</th>
              <th className="px-3 py-3">M</th>
              <th className="px-3 py-3">Av</th>
              <th className="px-3 py-3 text-emerald-400">P</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-gray-700">
                <td className="px-3 py-4 font-medium">{row.name}</td>
                <td className="px-3 py-4">{row.O}</td>
                <td className="px-3 py-4 text-green-400">{row.G}</td>
                <td className="px-3 py-4 text-yellow-400">{row.B}</td>
                <td className="px-3 py-4 text-red-400">{row.M}</td>
                <td className="px-3 py-4">{row.Av}</td>
                <td className="px-3 py-4 font-bold text-emerald-400 text-lg">{row.P}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MAÇ EKLEME */}
      <div className="bg-gray-800 rounded-xl p-4 shadow-lg mb-8">
        <h2 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Maç Ekle</h2>
        <form onSubmit={addMatch} className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <select 
              className="bg-gray-700 p-2 rounded w-1/3"
              value={homePlayer} onChange={(e) => setHomePlayer(e.target.value)}
            >
              {PLAYERS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            
            <div className="flex gap-2 items-center">
              <input 
                type="number" className="bg-gray-700 p-2 rounded w-12 text-center" placeholder="0"
                value={homeScore} onChange={(e) => setHomeScore(e.target.value)}
              />
              <span>-</span>
              <input 
                type="number" className="bg-gray-700 p-2 rounded w-12 text-center" placeholder="0"
                value={awayScore} onChange={(e) => setAwayScore(e.target.value)}
              />
            </div>

            <select 
              className="bg-gray-700 p-2 rounded w-1/3"
              value={awayPlayer} onChange={(e) => setAwayPlayer(e.target.value)}
            >
              {PLAYERS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded w-full">
            Maçı Kaydet
          </button>
        </form>
      </div>

      {/* SON MAÇLAR */}
      <div className="bg-gray-800 rounded-xl p-4 shadow-lg">
        <h2 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Son Maçlar</h2>
        <div className="space-y-2">
          {matches.map((match) => (
            <div key={match.id} className="flex justify-between items-center bg-gray-700 p-3 rounded">
              <span className="w-1/3 text-right">{match.home_player}</span>
              <span className="bg-gray-900 px-3 py-1 rounded font-mono font-bold text-emerald-400">
                {match.home_score} - {match.away_score}
              </span>
              <span className="w-1/3 text-left">{match.away_player}</span>
            </div>
          ))}
          {matches.length === 0 && <p className="text-gray-500 text-center">Henüz maç oynanmadı.</p>}
        </div>
      </div>
    </main>
  );
}