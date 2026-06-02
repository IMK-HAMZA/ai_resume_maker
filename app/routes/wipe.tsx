import { Brain } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import Footer from "~/Components/Footer";
import Navbar from "~/Components/Navbar";
import { usePuterStore } from "~/lib/puter";

const WipeApp = () => {
  const { auth, isLoading, error, fs, kv } = usePuterStore();
  const navigate = useNavigate();
  const [files, setFiles] = useState<FSItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadFiles = async () => {
    const files = (await fs.readDir("./")) as FSItem[];
    setFiles(files);
  };

  useEffect(() => {
    loadFiles();
  }, []);

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      navigate("/auth?next=/wipe");
    }
  }, [isLoading]);

  const handleDelete = async () => {
  const confirm = window.confirm("⚠️ This will force-delete all app data. Proceed?");
  if (!confirm) return;

  setIsDeleting(true);

  try {
    // 1. Get a fresh list of files
    const currentFiles = (await fs.readDir("./")) as FSItem[];
    
    // 2. Filter out system directories or the root itself
    // We only want to delete things WE created.
    const targets = currentFiles.filter(f => 
      f.name !== "." && 
      f.name !== ".." && 
      !f.name.startsWith(".puter") // Don't try to delete Puter's config
    );

    // 3. Delete with individual error handling (The "Safe-Delete" pattern)
    // This ensures if file A fails, file B still gets deleted.
    await Promise.allSettled(
      targets.map(async (file) => {
        try {
          // Recursive delete handles both files and folders
          await fs.delete(file.path); // Correct: 1 argument
        } catch (e) {
          console.warn(`Could not delete ${file.name}:`, e);
        }
      })
    );

    // 4. Flush the KV Store
    await kv.flush();

    // 5. Final UI Cleanup
    await loadFiles();
    alert("Wipe attempted. Refreshing app state.");
    
    // This forces the app to reset and clear any stuck memory
    window.location.reload(); 

  } catch (err) {
    console.error("Critical Wipe Error:", err);
    alert("Wipe encountered an error. Check console.");
  } finally {
    setIsDeleting(false);
  }
};

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black text-white text-xl">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center text-red-500 text-lg">
        Error: {error}
      </div>
    );
  }

  return (
    <>
      <Navbar/>
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-100 to-pink-200 text-slate-800 p-6">
  

      <div className="max-w-5xl mx-auto mt-12">
        {/* Header */}
        <div className="mb-8">
          <p className="text-4xl font-bold">🧹 Wipe App Data</p>
          <p className="text-gray-400 mt-2">
            Manage and delete all stored files from your application.
          </p>
        </div>

        {/* User Info */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-5 mb-6 shadow-lg">
          <p className="text-sm text-gray-400">Logged in as</p>
          <p className=" text-bold text-4xl text-gray-900">
            Username : {auth.user?.username}
          </p>
        </div>

        {/* Files Section */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">
              📁 Stored Files ({files.length})
            </h3>
          </div>

          {files.length === 0 ? (
            <p className="text-gray-400">No files found.</p>
          ) : (
            <div className="grid gap-3 max-h-80 overflow-y-auto pr-2">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex justify-between items-center bg-black/40 border border-white/10 px-4 py-3 rounded-xl hover:bg-black/60 transition"
                >
                  <p className="text-sm">{file.name}</p>
                  <span className="text-xs text-gray-400">{file.path}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Section */}
        <div className="mt-8 flex justify-end mb-12">
          <button
            onClick={handleDelete}
            disabled={isDeleting || files.length === 0}
            className={`px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300
                        ${
                          isDeleting
                            ? "bg-gray-600 cursor-not-allowed"
                            : "bg-red-600 hover:bg-red-700 hover:scale-105"
                        }`}
          >
            {isDeleting ? "Deleting..." : "🔥 Wipe Data"}
          </button>
        </div>
      </div>
    </div>
      <Footer/>
      </>
  );
};

export default WipeApp;
