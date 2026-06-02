import { type FormEvent, useState } from "react";
import Navbar from "~/Components/Navbar";
import FileUploader from "~/Components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { useNavigate } from "react-router";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "../../Constant/index";
import Footer from "~/Components/Footer";

const Upload = () => {
  const { auth, isLoading, fs, ai, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const handleFileSelect = (selectedFile: File | null) => {
    setFile(selectedFile);
  };

  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
  }: any) => {
    try {
      setIsProcessing(true);

      // 1. Auth Check
      setStatusText("Checking authentication...");
      if (!auth.isAuthenticated) {
        throw new Error("Please sign in to your Puter account first.");
      }

      // 2. Upload Resume
      setStatusText("Uploading resume...");
      const uploadedResult = await fs.upload([file]);
      if (!uploadedResult)
        throw new Error("Upload failed. Puter storage might be full.");

      const uploadedFile = Array.isArray(uploadedResult)
        ? uploadedResult[0]
        : uploadedResult;
      if (!uploadedFile?.path)
        throw new Error("Resume upload failed to return a path.");

      // 3. Convert to Image
      setStatusText("Converting PDF (this takes a moment)...");
      let imageFile;
      try {
        imageFile = await convertPdfToImage(file);
      } catch (e) {
        throw new Error("PDF Conversion failed. Is the file corrupted?");
      }

      if (!imageFile?.file) throw new Error("Could not process PDF pages.");

      // 4. Upload Image
      setStatusText("Uploading analysis image...");
      const imageResult = await fs.upload([imageFile.file]);
      const uploadedImage = Array.isArray(imageResult)
        ? imageResult[0]
        : imageResult;
      if (!uploadedImage?.path) throw new Error("Image upload failed.");

      // 5. AI Analysis
      setStatusText("Analyzing with AI (usually 30-45s)...");
      const uuid = generateUUID();

      // We use uploadedImage.path because AI vision performs better on images
      // prepareInstructions combines your companyName, jobTitle, and jobDescription
      const feedback = await ai.feedback(
        uploadedImage.path,
        prepareInstructions({ jobTitle, jobDescription }),
      );

      if (!feedback || !feedback.message)
        throw new Error("AI did not respond. Try a smaller PDF.");

      let feedbackText =
        typeof feedback.message.content === "string"
          ? feedback.message.content
          : feedback.message.content[0].text;

      // Clean AI response
      feedbackText = feedbackText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let parsedFeedback;
      try {
        parsedFeedback = JSON.parse(feedbackText);
      } catch (err) {
        console.error("AI Output:", feedbackText);
        throw new Error(
          "AI returned an invalid format. Please click Analyze again.",
        );
      }

      // 6. Save and Redirect
      const data = {
        id: uuid,
        resumePath: uploadedFile.path,
        imagePath: uploadedImage.path,
        companyName,
        jobTitle,
        jobDescription,
        feedback: parsedFeedback,
      };

      await kv.set(`resume:${uuid}`, JSON.stringify(data));
      setStatusText("Success! Redirecting...");
      navigate(`/resume/${uuid}`);
    } catch (error: any) {
      console.error("CRITICAL ERROR:", error);

      let msg = "An unknown error occurred";
      if (error instanceof Error) msg = error.message;
      else if (typeof error === "string") msg = error;
      else if (error?.message) msg = error.message;
      else if (typeof error === "object") msg = JSON.stringify(error);

      setStatusText(`Error: ${msg}`);
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a PDF file first.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    handleAnalyze({
      companyName: formData.get("company-name"),
      jobTitle: formData.get("job-title"),
      jobDescription: formData.get("job-description"),
      file,
    });
  };


  return (
    <main className="bg-[#f8fafc] bg-[url('/images/bg-main.svg')] bg-cover min-h-screen font-sans antialiased text-slate-900">
      {/* Navigation Bar Area */}
   
    <Navbar/>
      <nav
        className="h-[70px] w-full border-b border-slate-200 
                flex items-center justify-between px-6 relative"
      >
        {/* CENTER - Title (Perfectly Centered) */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <p className="text-1xl md:text-1xl  text-slate-900 mb-5 mt-5">
            Our{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              AI-powered
            </span>{" "}
            engine analyzes your resume against job requirements to give you a
            competitive edge.
          </p>
        </div>
      </nav>
      <section className="max-w-6xl mx-auto ">
        {/* Header Section */}
    

        <div className="relative">
          {isProcessing ? (
            /* Advanced Processing State */
            <div className="bg-white/70 backdrop-blur-xl p-12 rounded-3xl shadow-2xl border border-white flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="浸9.75s4.5 4.5 9 4.5m0-4.5V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V6a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 6v3"
                    />
                  </svg>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                {statusText}
              </h2>
              <p className="text-slate-500 mb-8">
                This usually takes about 30 seconds
              </p>

              <div className="w-full max-w-xs bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full animate-progress origin-left"></div>
              </div>
            </div>
          ) : (
            /* Elegant Form State */
            <div className="mb-12 bg-white rounded-3xl shadow-[0_20px_50px_rgba(8,_112,_184,_0.07)] border border-slate-100 overflow-hidden transition-all max-w-full mx-auto">
              <div className="bg-white rounded-3xl shadow-[0_20px_50px_rgba(8,_112,_184,_0.07)] border border-slate-100 overflow-hidden transition-all w-full mx-auto">
                <div className="p-10 md:p-14">
                  <form onSubmit={handleSubmit} className="w-full">
                    {/* Main Flex Container */}
                    <div className="flex flex-col lg:flex-row gap-10 w-full">
                      {/* LEFT SIDE → 70% */}
                      <div className="w-full lg:w-[70%] space-y-8">
                        {/* Company Name */}
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-700 ml-1">
                            Company Name
                          </label>
                          <input
                            required
                            name="company-name"
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl 
                         focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 
                         focus:bg-white outline-none transition-all 
                         placeholder:text-slate-400 shadow-sm"
                            placeholder="e.g. Microsoft"
                          />
                        </div>

                        {/* Target Job Title */}
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-700 ml-1">
                            Target Job Title
                          </label>
                          <input
                            required
                            name="job-title"
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl 
                         focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 
                         focus:bg-white outline-none transition-all 
                         placeholder:text-slate-400 shadow-sm"
                            placeholder="e.g. Senior Product Designer"
                          />
                        </div>

                        {/* Job Description */}
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-700 ml-1">
                            Job Description
                          </label>
                          <textarea
                            required
                            name="job-description"
                            rows={6}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl 
                         focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 
                         focus:bg-white outline-none transition-all 
                         placeholder:text-slate-400 resize-none shadow-sm"
                            placeholder="Paste the key responsibilities and requirements here..."
                          />
                        </div>
                      </div>

                      {/* RIGHT SIDE → 30% */}
                      <div className="w-full lg:w-[30%] flex flex-col justify-between">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-700 ml-1">
                            Resume File (PDF)
                          </label>

                          <div
                            className="h-full p-6 bg-slate-50 border-2 border-dashed 
                            border-slate-200 rounded-2xl 
                            hover:border-blue-400 hover:bg-blue-50/30 
                            transition-all duration-300 
                            flex items-center justify-center text-center"
                          >
                            <FileUploader onFileSelect={handleFileSelect} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button - Full Width Below */}
                    <button
                      type="submit"
                      className="w-full mt-12 bg-slate-900 text-white py-5 rounded-2xl 
                   font-bold text-xl hover:bg-blue-600 transition-all 
                   duration-300 shadow-xl shadow-slate-200 
                   hover:shadow-blue-500/25 flex items-center 
                   justify-center gap-3 group"
                    >
                      <span>Analyze My Resume</span>
                      <svg
                        className="w-6 h-6 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </button>
                  </form>
                </div>

                {/* Footer Badges */}
              </div>

                    </div>
          )}

          {/* Error Message */}
          {!isProcessing && statusText.startsWith("Error") && (
            <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top-2">
              <div className="p-1 bg-red-100 rounded-full text-red-600">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="text-sm">
                <p className="font-bold text-red-800">
                  Analysis encountered a hitch
                </p>
                <p className="text-red-600">
                  {statusText.replace("Error: ", "")}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
     <Footer/>

    </main>
  );
};

export default Upload;
