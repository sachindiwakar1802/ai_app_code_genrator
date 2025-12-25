import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Select from "react-select";
import { BsStars } from "react-icons/bs";
import { HiOutlineCode } from "react-icons/hi";
import Editor from "@monaco-editor/react";
import { IoCloseSharp, IoCopy } from "react-icons/io5";
import { PiExportBold } from "react-icons/pi";
import { ImNewTab } from "react-icons/im";
import { FiRefreshCcw } from "react-icons/fi";
import { GoogleGenAI } from "@google/genai";
import { ClipLoader } from "react-spinners";
import { toast } from "react-toastify";

const Home = () => {
  const options = [
    { value: "html-css", label: "HTML + CSS" },
    { value: "html-tailwind", label: "HTML + Tailwind CSS" },
    { value: "html-bootstrap", label: "HTML + Bootstrap" },
    { value: "html-css-js", label: "HTML + CSS + JS" },
    { value: "html-tailwind-bootstrap", label: "HTML + Tailwind + Bootstrap" },
  ];

  const [outputScreen, setOutputScreen] = useState(false);
  const [tab, setTab] = useState(1);
  const [prompt, setPrompt] = useState("");
  const [frameWork, setFrameWork] = useState(options[0]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [isNewTabOpen, setIsNewTabOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const extractCode = (response) => {
    const match = response.match(/```(?:\w+)?\n?([\s\S]*?)```/);
    return match ? match[1].trim() : response.trim();
  };

  const ai = new GoogleGenAI({
    apiKey: "AIzaSyAz3sK4RvNWu_myRPSon_HZGhmZ6Y_qYo0", // move to .env later
  });

  const getResponse = async () => {
    if (!prompt.trim()) return toast.error("Please describe your component");

    try {
      setLoading(true);
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `
Generate a modern UI component.

Component: ${prompt}
Framework: ${frameWork.value}

Rules:
- Return ONLY code
- Single HTML file
- No explanations
- Clean & responsive UI
`,
      });

      setCode(extractCode(response.text));
      setOutputScreen(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate code");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard");
  };

  const downloadFile = () => {
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "GenUI-Code.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Navbar />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 lg:px-16 mt-6">
        {/* LEFT */}
        <div className="bg-[#141319] rounded-xl p-6">
          <h3 className="sp-text text-2xl">AI Component Generator</h3>
          <p className="text-gray-400 mt-2">
            Describe your component and let AI code it.
          </p>

          <p className="mt-4 font-semibold">Framework</p>
          <Select
            options={options}
            value={frameWork}
            onChange={setFrameWork}
            className="mt-2"
            styles={{
              control: (base) => ({
                ...base,
                backgroundColor: "#111",
                borderColor: "#333",
              }),
              menu: (base) => ({
                ...base,
                backgroundColor: "#111",
                color: "#fff",
              }),
              singleValue: (base) => ({ ...base, color: "#fff" }),
            }}
          />

          <p className="mt-5 font-semibold">Describe your component</p>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe UI in detail..."
            className="w-full min-h-[200px] mt-3 p-4 rounded-xl bg-[#09090B] outline-none focus:ring-2 focus:ring-purple-500 resize-none"
          />

          {/* ✅ FIXED BUTTON ALIGNMENT */}
          <div className="flex w-full justify-end mt-4">
            <button
              onClick={getResponse}
              className="flex items-center gap-2 px-2 py-3 rounded-lg 
                         bg-gradient-to-r from-purple-400 to-purple-600 
                         hover:opacity-80 hover:scale-105 transition"
            >
              {loading ? <ClipLoader size={18} color="white" /> : <BsStars />}
              Generate
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="bg-[#141319] rounded-xl h-[80vh] overflow-hidden">
          {!outputScreen ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-2xl">
                <HiOutlineCode />
              </div>
              <p className="mt-3">Your code will appear here</p>
            </div>
          ) : (
            <>
              <div className="flex bg-[#17171c] p-2 gap-2">
                <button
                  onClick={() => setTab(1)}
                  className={`w-1/2 py-2 rounded ${
                    tab === 1 ? "bg-purple-600" : "bg-zinc-800"
                  }`}
                >
                  Code
                </button>
                <button
                  onClick={() => setTab(2)}
                  className={`w-1/2 py-2 rounded ${
                    tab === 2 ? "bg-purple-600" : "bg-zinc-800"
                  }`}
                >
                  Preview
                </button>
              </div>

              <div className="flex justify-between items-center px-4 h-12 bg-[#17171c]">
                <p className="font-semibold">Editor</p>
                <div className="flex gap-2">
                  {tab === 1 ? (
                    <>
                      <button onClick={copyCode}><IoCopy /></button>
                      <button onClick={downloadFile}><PiExportBold /></button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setIsNewTabOpen(true)}>
                        <ImNewTab />
                      </button>
                      <button onClick={() => setRefreshKey((p) => p + 1)}>
                        <FiRefreshCcw />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {tab === 1 ? (
                <Editor
                  value={code}
                  theme="vs-dark"
                  language="html"
                  height="100%"
                />
              ) : (
                <iframe
                  key={refreshKey}
                  srcDoc={code}
                  className="w-full h-full bg-white"
                />
              )}
            </>
          )}
        </div>
      </div>

      {isNewTabOpen && (
        <div className="fixed inset-0 bg-white z-50">
          <div className="flex justify-between p-4 bg-gray-100">
            <p className="font-bold text-black">Preview</p>
            <button onClick={() => setIsNewTabOpen(false)}>
              <IoCloseSharp />
            </button>
          </div>
          <iframe srcDoc={code} className="w-full h-full" />
        </div>
      )}
    </>
  );
};

export default Home;
