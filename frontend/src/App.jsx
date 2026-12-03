
import { useState } from "react";
import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [jobDescription, setJobDescription] = useState("");
  const [matchResult, setMatchResult] = useState("");
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState("");

  async function askAI(event) {
  event.preventDefault();

  setLoading(true);
  setAnswer("");
  setError("");

  try {
    const response = await fetch("http://127.0.0.1:8000/ask-ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to get an AI response.");
    }

    setAnswer(data.answer);
  } catch (err) {
    setError(err.message || "Could not connect to the backend.");
  } finally {
    setLoading(false);
  }
}

// PUT matchResume() HERE — outside askAI()

async function matchResume() {
  if (!resumeText.trim()) {
    setMatchError("Please upload your resume first.");
    return;
  }

  if (!jobDescription.trim()) {
    setMatchError("Please enter a job description.");
    return;
  }

  setMatchLoading(true);
  setMatchError("");
  setMatchResult("");

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/match-resume",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume_text: resumeText,
          job_description: jobDescription,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to match your resume.");
    }

    
    console.log("Complete API response:", data);
    console.log("Gemini analysis:", data.analysis);

    const parsedAnalysis =
      typeof data.analysis === "string"
        ? JSON.parse(data.analysis)
        : data.analysis;

    setMatchResult(parsedAnalysis);

  } catch (err) {
    setMatchError(err.message || "Could not connect to the backend.");
  } finally {
    setMatchLoading(false);
  }
}


  return (
  <div className="app">
    <header className="app-header">
      <div>
        <h1>AI Resume Matcher</h1>
        <p>
          Analyze your resume against job descriptions
          using artificial intelligence.
        </p>
      </div>

      <span className="app-badge">AI Powered</span>
    </header>

      
      <section className="resume-upload">
        <h2>Upload Your Resume</h2>
        <p>Select a PDF or Word document to extract its text.</p>

        <form onSubmit={uploadResume}>
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(event) => {
              setResumeFile(event.target.files[0] || null);
              setResumeText("");
              setUploadError("");
            }}
            required
          />

          <button type="submit" disabled={uploadLoading}>
            {uploadLoading ? "Uploading..." : "Upload Resume"}
          </button>
        </form>

        {uploadError && (
          <p className="error">{uploadError}</p>
        )}

        {resumeText && (
          <section className="resume-result">
            <h3>Extracted Resume Text</h3>
            <p>Resume uploaded and processed successfully.</p>
            <pre>{resumeText}</pre>
          </section>
        )}
      </section>

      
      <section className="job-description">
        <h2>Job Description</h2>
        <p>Paste the job posting you want to compare with your resume.</p>

        <textarea
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder="Paste the job description here..."
          rows={8}
        />
      </section>

      
      <button
        type="button"
        onClick={matchResume}
        disabled={matchLoading}
      >
        {matchLoading ? "Analyzing Resume..." : "Match My Resume"}
      </button>


      <form onSubmit={askAI}>
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="e.g. What skills should a Python developer resume include?"
          rows={4}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Ask AI"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {answer && (
        <section className="answer">
          <h2>Gemini's Answer</h2>
          <p>{answer}</p>
        </section>
      )}
      {matchError && (
        <p className="error">{matchError}</p>
      )}

      {matchResult && (
        <section className="match-result">
          <h2>Resume Matching Results</h2>


          <div className="score-section">
            <div
              className="score-circle"
              style={{
                
                
              background: `conic-gradient(
                ${
                  matchResult.match_score >= 75
                    ? "#16a34a"
                    : matchResult.match_score >= 50
                    ? "#f59e0b"
                    : "#dc2626"
                } ${Math.max(matchResult.match_score ?? 0, 2)}%,
                #e2e8f0 ${Math.max(matchResult.match_score ?? 0, 2)}%
              )`

              // background: `conic-gradient(
              //   ${
              //     matchResult.match_score >= 75
              //       ? "#16a34a"
              //       : matchResult.match_score >= 50
              //       ? "#f59e0b"
              //       : "#dc2626"
              //   } ${matchResult.match_score ?? 0}%,
              //   #e2e8f0 ${matchResult.match_score ?? 0}%
              // )`



              }}
            >
              <div className="score-inner">
                <span>{matchResult.match_score ?? 0}%</span>
              </div>
            </div>

            <div>
              
              <h3>
                {matchResult.match_score >= 75
                  ? "Excellent Match"
                  : matchResult.match_score >= 50
                  ? "Good Match"
                  : "Needs Improvement"}
              </h3>

              
              <p>
                {matchResult.score_explanation ||
                  "Your resume has been analyzed against the job requirements."}
              </p>

            </div>
          </div>
          
          <p>
            {matchResult.score_explanation || "No explanation provided."}
          </p>
          
          <div className="results-grid">

            <div className="result-card">
              <h3>Matched Skills</h3>
              <ul>
                {(matchResult.matched_skills || []).map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="result-card">
              <h3>Missing Skills</h3>
              <ul>
                {(matchResult.missing_skills || []).map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="result-card">
              <h3>Relevant Experience</h3>
              <ul>
                {(matchResult.relevant_experience || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="result-card">
              <h3>Recommendations</h3>
              <ul>
                {(matchResult.recommendations || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

          </div>

        </section>

      )}

    </div>
  );


  async function uploadResume(event) {
    event.preventDefault();

    if (!resumeFile) {
      setUploadError("Please select a resume first.");
      return;
    }

    setUploadLoading(true);
    setUploadError("");
    setResumeText("");
    

    try {
      const formData = new FormData();
      formData.append("file", resumeFile);

      const response = await fetch(
        "http://127.0.0.1:8000/upload-resume",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to upload resume."
        );
      }

      setResumeText(data.text);
    } catch (err) {
      setUploadError(
        err.message || "Could not connect to the backend."
      );
    } finally {
      setUploadLoading(false);
    }
  }

}

export default App;