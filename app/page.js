"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Header from "@/components/Header";
import toast from "react-hot-toast";


export default function Home() {
  const [user, setUser] = useState(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
  const getUser = async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
    setLoading(false);
  };

  getUser();

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    }
  );

  return () => {
    listener.subscription.unsubscribe();
  };
}, []);


  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false });

    setBookmarks(data || []);
  };

  useEffect(() => {
    if (!user) return;

    fetchBookmarks();

    const channel = supabase
      .channel("bookmarks-channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
        },
        () => {
          fetchBookmarks();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user]);

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

const handleAddBookmark = async () => {
  if (!title || !url) {
    toast.error("Please fill both fields");
    return;
  }

  await supabase.from("bookmarks").insert({
    title,
    url,
    user_id: user.id,
  });

  toast.success("Bookmark added!");

  setTitle("");
  setUrl("");
};


 const handleDelete = async (id) => {
  await supabase.from("bookmarks").delete().eq("id", id);
  toast.success("Bookmark deleted");
};

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

if (loading) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}



  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg">
          <h1 className="text-3xl font-bold text-blue-600 mb-6">
            Smart Bookmark App
          </h1>
          <p className="text-gray-700 mb-6">
          Securely save and access your bookmarks anytime.
          </p>
          <button
            onClick={handleLogin}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header user={user} onLogout={handleLogout} />

     <main className="flex-grow bg-gradient-to-br from-gray-50 to-blue-50 p-6">

     <div className="max-w-3xl mx-auto px-4 ">

         <div className="flex flex-col sm:flex-row gap-3 mb-6">

           <input
  type="text"
  placeholder="Enter title"
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  className="flex-1 border border-gray-300 p-3 rounded-lg 
             text-gray-800 placeholder-gray-400 
             focus:outline-none focus:ring-2 focus:ring-blue-500"
/>

<input
  type="text"
  placeholder="Enter URL"
  value={url}
  onChange={(e) => setUrl(e.target.value)}
  className="flex-1 border border-gray-300 p-3 rounded-lg 
             text-gray-800 placeholder-gray-400 
             focus:outline-none focus:ring-2 focus:ring-blue-500"
/>

           <button
  onClick={handleAddBookmark}
  className="w-full sm:w-auto px-5 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
>
  Add
</button>


          </div>

          {bookmarks.length === 0 && (
            <p className="text-center text-gray-500 mt-8">
              No bookmarks yet 
            </p>
          )}

          <div className="grid gap-4">
        {bookmarks.map((bookmark) => (
  <div
    key={bookmark.id}
    className="flex flex-col sm:flex-row sm:items-center sm:justify-between 
               bg-white shadow-md rounded-lg p-4
               hover:shadow-lg hover:scale-[1.01]
               transition duration-200"
  >
  <div className="space-y-1">

      <a
        href={bookmark.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-lg font-semibold text-blue-600 hover:underline break-all"
      >
        {bookmark.title}
      </a>
      <p className="text-sm text-gray-500 break-all">
        {bookmark.url}
      </p>
    </div>

   <div className="flex flex-wrap gap-4 mt-3 sm:mt-0 text-sm">

      <button
        onClick={() => {
          navigator.clipboard.writeText(bookmark.url);
          toast.success("URL copied!");
        }}
      className="whitespace-nowrap text-sm text-gray-500 hover:text-blue-600"

      >
        Copy URL
      </button>

      <button
        onClick={() => handleDelete(bookmark.id)}
      className="whitespace-nowrap text-red-500 hover:text-red-600 text-sm font-medium"

      >
        Remove
      </button>
    </div>
  </div>
))}


          </div>
        </div>
      </main>
    </div>
  );
}
