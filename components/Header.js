export default function Header({ user, onLogout }) {
  return (
    <div className="w-full flex justify-between items-center px-6 py-4 border-b bg-white shadow-sm">
      <h1 className="text-xl font-bold text-blue-600">Your Bookmarks</h1>

      {user && (
        <button
          onClick={onLogout}
          className="text-sm font-semibold px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
        >
          Logout
        </button>
      )}
    </div>
  );
}
