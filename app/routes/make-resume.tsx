import { useState } from "react";
import { usePuterStore } from "~/lib/puter";
import { jsPDF } from "jspdf";
import { marked } from "marked";
import { useNavigate } from "react-router";
import Navbar from "~/Components/Navbar";
import Footer from "~/Components/Footer";

const MakeResume = () => {
  const navigate = useNavigate();
  const { auth, ai } = usePuterStore();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    qualification: "",
    experience: "",
    skills: "",
    objective: "",
  });

  const [template, setTemplate] = useState("executive");
  const [generatedResume, setGeneratedResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // ================= ADVANCED TECH-CENTRIC STYLES =================
  const resumeThemes = {
    executive: `
    .resume h1 { font-size: 32px; font-weight: 900; color: #0f172a; letter-spacing: 1px; }
    .resume h2 { font-size: 20px; font-weight: 700; color: #2563eb; border-bottom: 2px solid #e5e7eb; margin-top: 12px; padding-bottom: 6px; }
    .resume p { color: #374151; line-height: 1.8; font-size: 14px; }
    .resume { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; }
  `,

    tech: `
    .resume h1 { font-size: 28px; font-weight: 800; color: #111827; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #059669; text-transform: uppercase; margin-top: 14px; }
    .resume p { color: #4b5563; line-height: 1.6; }
    .resume { border-left: 4px solid #059669; padding-left: 12px; }
  `,

    elegant: `
    .resume h1 { font-size: 30px; font-weight: 700; color: #1f2937; font-family: 'Georgia', serif; }
    .resume h2 { font-size: 18px; font-weight: 600; color: #6b7280; border-bottom: 1px solid #d1d5db; margin-top: 10px; }
    .resume p { color: #374151; font-size: 15px; }
    .resume { background: #fafafa; padding: 20px; border-radius: 8px; }
  `,

    bold: `
    .resume h1 { font-size: 34px; font-weight: 900; color: #000; text-transform: uppercase; }
    .resume h2 { font-size: 20px; font-weight: 800; color: #dc2626; margin-top: 16px; }
    .resume p { color: #1f2937; font-size: 14px; line-height: 1.7; }
    .resume { font-family: 'Arial Black', Gadget, sans-serif; }
  `,

    sleek: `
    .resume h1 { font-size: 28px; font-weight: 700; color: #0f172a; }
    .resume h2 { font-size: 17px; font-weight: 600; color: #3b82f6; margin-top: 12px; }
    .resume p { color: #374151; font-size: 14px; }
    .resume { border-top: 3px solid #3b82f6; padding-top: 10px; }
  `,

    gradient: `
    .resume h1 { font-size: 30px; font-weight: 800; background: linear-gradient(to right, #3b82f6, #9333ea); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #9333ea; margin-top: 14px; }
    .resume p { color: #374151; }
  `,

    monochrome: `
    .resume h1 { font-size: 28px; font-weight: 700; color: #000; }
    .resume h2 { font-size: 18px; font-weight: 600; color: #111; border-bottom: 1px solid #000; }
    .resume p { color: #333; }
    .resume { background: #fff; border: 1px solid #000; padding: 20px; }
  `,

    futuristic: `
    .resume h1 { font-size: 30px; font-weight: 900; color: #06b6d4; text-transform: uppercase; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #0ea5e9; margin-top: 12px; }
    .resume p { color: #334155; font-family: 'Roboto Mono', monospace; }
    .resume { background: #f0f9ff; border-left: 4px solid #06b6d4; padding-left: 12px; }
  `,

    professional: `
    .resume h1 { font-size: 28px; font-weight: 800; color: #1f2937; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #2563eb; margin-top: 12px; }
    .resume p { color: #374151; line-height: 1.6; }
    .resume { font-family: 'Calibri', sans-serif; }
  `,

    luxury: `
    .resume h1 { font-size: 32px; font-weight: 900; color: #b45309; font-family: 'Times New Roman', serif; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #92400e; margin-top: 12px; }
    .resume p { color: #78350f; }
    .resume { background: #fff7ed; border: 2px solid #f59e0b; padding: 20px; }
  `,

    dynamic: `
    .resume h1 { font-size: 30px; font-weight: 900; color: #dc2626; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #ea580c; margin-top: 12px; }
    .resume p { color: #374151; }
    .resume { border-left: 4px solid #dc2626; padding-left: 12px; }
  `,

    refined: `
    .resume h1 { font-size: 28px; font-weight: 700; color: #0f172a; font-family: 'Cambria', serif; }
    .resume h2 { font-size: 18px; font-weight: 600; color: #475569; margin-top: 12px; }
    .resume p { color: #334155; font-size: 15px; }
    .resume { background: #f9fafb; padding: 20px; border-radius: 6px; }
  `,

    innovation: `
    .resume h1 { font-size: 30px; font-weight: 900; color: #2563eb; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #9333ea; margin-top: 12px; }
    .resume p { color: #374151; }
    .resume { border-top: 3px solid #2563eb; border-bottom: 3px solid #9333ea; padding: 10px; }
  `,

    prestige: `
    .resume h1 { font-size: 32px; font-weight: 900; color: #111827; font-family: 'Garamond', serif; }
    .resume h2 { font-size: 18px; font-weight: 700; color: #374151; margin-top: 12px; }
    .resume p { color: #1f2937; }
    .resume { background: #f3f4f6; padding: 20px; border: 1px solid #d1d5db; }
  `,
  };

  const selectedThemeStyle =
    resumeThemes[template as keyof typeof resumeThemes] || "";

  // // ================= HANDLERS =================
  // const handleChange = (
  //   e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  // ) => {
  //   setForm({ ...form, [e.target.name]: e.target.value });
  // };
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    if (name === "phone") {
      // This regex (\D) finds everything that is NOT a number and replaces it with ""
      const onlyNums = value.replace(/\D/g, "");

      // Check length to ensure it doesn't exceed 11 digits
      if (onlyNums.length <= 11) {
        setForm((prev) => ({ ...prev, [name]: onlyNums }));
      }
      return; // Exit early so the general setter doesn't run
    }

    // General setter for other fields
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setProfileImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  // ================= AI GENERATE (Updated for High-End Quality) =================
  const handleGenerate = async () => {
    // 1. Check for empty fields
    if (!form.name || !form.email || !form.phone) {
      alert("Please fill in Name, Email, and Phone.");
      return;
    }

    // 2. Email Validation Regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address (e.g. user@example.com)");
      return;
    }

    // 3. Phone Number length check
    if (form.phone.length !== 11) {
      alert("Phone number must be exactly 11 digits.");
      return;
    }

    setLoading(true);

    const prompt = `
           You are a Senior Recruiter at a Top Tier (FAANG) tech company. 
           Create a world-class, ATS-optimized resume for a high-level applicant.
             
           Markdown Formatting Rules:
           - Header: Use a large ### for the Name.
           - Professional Summary: Write a punchy 3-line summary focusing on high-impact results.
           - Experience: Use bullet points. Each bullet should start with an action verb (e.g., "Spearheaded", "Architected", "Optimized").
           - Quantify results: Mention numbers/percentages (e.g., "Increased efficiency by 40%").
           - Use ## for Section Headings.
           - must seprate the each expeirience with ### and the company name and role should be in bold.
           - Skills: List as a comma-separated line.
           - Use a professional and modern tone, suitable for senior tech roles.
           Candidate Details:
           Name: ${form.name}
           Email: ${form.email}
           Phone: ${form.phone}
           Qualification: ${form.qualification}
           Experience: ${form.experience}
           Skills: ${form.skills}
           Goal: ${form.objective}
           `;

    const response = await ai.chat(prompt);
    let content = "Error generating resume.";

    if (typeof response?.message?.content === "string") {
      content = response.message.content;
    } else if (Array.isArray(response?.message?.content)) {
      content = response.message.content
        .map((part: any) => part.text || "")
        .join("\n");
    }

    const formattedHTML = await marked.parse(content);
    setGeneratedResume(formattedHTML);
    setLoading(false);
  };

  // ================= PDF EXPORT =================
  const handleDownloadPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const element = document.getElementById("resume-content");
    if (!element) return;

    doc.html(element, {
      callback: (pdf) =>
        pdf.save(`${form.name.replace(/\s+/g, "_")}_Resume.pdf`),
      margin: [40, 40, 40, 40],
      autoPaging: "text",
      x: 0,
      y: 0,
      width: 520, // Adjusted for A4 margins
      windowWidth: 800,
    });
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <Navbar />

      <div className="flex gap-10 max-xl:flex-col mt-10 items-start justify-center">
        {/* INPUT SECTION */}
        <section className="w-full xl:w-[700px] bg-white p-6 rounded-3xl shadow-xl h-fit border border-slate-200 mb-12">
          <div className="flex flex-col gap-5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">
                Select Visual Style
              </label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none ring-blue-500 focus:ring-2"
              >
                <option value="executive">Executive</option>
                <option value="elegant">Elegant</option>
                <option value="bold">Bold</option>
                <option value="sleek">Sleek </option>
                <option value="gradient">Gradient </option>
                <option value="monochrome">Mono chrome </option>
                <option value="futuristic">Futiristic</option>
                <option value="professional">Professional </option>
                <option value="luxury">Luxury</option>
                <option value="dynamic">Dynamic </option>
                <option value="refined">Refined </option>
                <option value="innovation">Innovation </option>
                <option value="prestige">Prestige</option>
              </select>
            </div>

            <input
              name="name"
              placeholder="Full Name"
              onChange={handleChange}
              className="p-3 border rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                name="email"
                placeholder="Email"
                onChange={handleChange}
                className="p-3 border rounded-xl"
              />
              <input
                name="phone"
                value={form.phone}
                placeholder="Phone (cannot exceed 11 digits)"
                onChange={handleChange}
                className="p-3 border rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">
                Professional Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="cursor-pointer w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            <textarea
              name="qualification"
              placeholder="Education/Qualifications"
              onChange={handleChange}
              className="p-3 border rounded-xl min-h-[80px]"
            />
            <textarea
              name="experience"
              placeholder="Work History (Key Roles)"
              onChange={handleChange}
              className="p-3 border rounded-xl min-h-[100px]"
            />
            <textarea
              name="skills"
              placeholder="Skills (React, Python, etc.)"
              onChange={handleChange}
              className="p-3 border rounded-xl"
            />
            <textarea
              name="objective"
              placeholder="What is your career goal?"
              onChange={handleChange}
              className="p-3 border rounded-xl"
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
            >
              {loading ? "AI is writing..." : "Generate Pro Resume"}
            </button>
          </div>
        </section>

        {/* PREVIEW SECTION */}
        <section className="flex-1 ">
          {generatedResume ? (
            <div className="sticky top-10">
              <div className="flex justify-between items-center mb-6">
                <p className="text-slate-500 font-medium">Live </p>
                <button
                  onClick={handleDownloadPDF}
                  className="bg-slate-900 hover:bg-black text-white px-6 py-2.5 rounded-full font-bold shadow-xl transition-all active:scale-95"
                >
                  Export as PDF
                </button>
              </div>

              <div className="bg-white p-12 rounded-[2rem] shadow-2xl border border-slate-100">
                <div id="resume-content" className="resume">
                  <style>{selectedThemeStyle}</style>

                  {profileImage && (
                    <div className="flex justify-start mb-8">
                      <img
                        src={profileImage}
                        className="w-24 h-24 rounded-2xl object-cover shadow-md border-2 border-white"
                        alt="Profile"
                      />
                    </div>
                  )}

                  <div
                    className="prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: generatedResume }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-white rounded-[2rem] border-4 border-dashed border-slate-200">
              <div className="bg-slate-50 p-6 rounded-full mb-4">✨</div>
              <p className="text-slate-400 font-medium">
                Your world-class resume will appear here
              </p>
            </div>
          )}
        </section>
      </div>
      <Footer/>
    </main>
  );
};

export default MakeResume;
