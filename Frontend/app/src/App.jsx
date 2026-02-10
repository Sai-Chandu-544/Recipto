import { useState } from "react";

function App() {
  const [mallFile, setMallFile] = useState(null);
  const [giftFile, setGiftFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [count, setCount] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mallFile || !giftFile) {
      setMessage("Please select both files");
      return;
    }

    const formData = new FormData();
    formData.append("mall", mallFile);
    formData.append("giftcards", giftFile);

    setLoading(true);
    setMessage("");
    setCount(null);

    try {
      const res = await fetch("http://localhost:1000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.msg || "Upload failed");
      } else {
        setMessage(data.message);
        setCount(data.totalMallsSaved);
      }
    } catch (err) {
      setMessage("Server error. Is backend running?");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Mall Gift Card Mapper
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Upload Mall JSON
            </label>
            <input
              type="file"
              accept=".json"
              onChange={(e) => setMallFile(e.target.files[0])}
              className="w-full border border-gray-300 rounded-lg p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Upload Gift Cards CSV
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setGiftFile(e.target.files[0])}
              className="w-full border border-gray-300 rounded-lg p-2"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? "Processing..." : "Upload & Process"}
          </button>
        </form>

        {message && (
          <div className="mt-4 text-center font-semibold text-indigo-700">
            {message}
          </div>
        )}

        {count !== null && (
          <div className="mt-2 text-center font-bold text-green-700">
            Total malls saved in DB: {count}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
