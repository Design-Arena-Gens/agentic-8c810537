"use client";

import React, { useCallback, useState } from "react";

type ResultRow = {
  fileName: string;
  fullName?: string;
  email?: string;
  phone?: string;
  yearsExperience?: number | null;
  currentRole?: string;
  topSkills?: string[];
  summary?: string;
  matchScore?: number | null;
  matchSummary?: string;
  sheetRowNumber?: number | null;
  error?: string;
};

export default function Upload() {
  const [files, setFiles] = useState<File[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<ResultRow[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const onFilesSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const list = Array.from(e.target.files);
    setFiles(list.slice(0, 100));
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const items = e.dataTransfer.files;
    const list = Array.from(items);
    setFiles(list.slice(0, 100));
  }, []);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const submit = async () => {
    if (files.length === 0) {
      setMessage("Please add at least one CV file.");
      return;
    }
    setMessage(null);
    setIsSubmitting(true);
    setResults(null);

    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    form.append("jobDescription", jobDescription);

    try {
      const res = await fetch("/api/process", {
        method: "POST",
        body: form
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed (${res.status})`);
      }
      const data = await res.json();
      setResults(data.results as ResultRow[]);
      if (data.sheetUrl) {
        setMessage(`Completed. Logged ${data.results?.length ?? 0} rows to Google Sheets.`);
      } else {
        setMessage("Completed.");
      }
    } catch (err: any) {
      setMessage(err?.message || "Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontWeight: 600, display: "block", marginBottom: 8 }}>Job description (optional)</label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the role description or key requirements to tailor the summary and matching..."
          rows={5}
          style={{ width: "100%", border: "1px solid #ddd", borderRadius: 8, padding: 12 }}
        />
      </div>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        style={{
          border: "2px dashed #aaa",
          borderRadius: 12,
          padding: 24,
          textAlign: "center",
          marginBottom: 12,
          background: "#fafafa"
        }}
      >
        <p style={{ margin: 0, fontWeight: 600 }}>Drag and drop up to 100 CVs here</p>
        <p style={{ margin: 8, color: "#666" }}>(PDF, DOCX, or TXT)</p>
        <input type="file" multiple accept=".pdf,.docx,.txt" onChange={onFilesSelected} />
      </div>
      {files.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <strong>Selected files:</strong>
          <ul>
            {files.map((f) => (
              <li key={f.name}>
                {f.name} ({Math.round(f.size / 1024)} KB) {" "}
                <button
                  type="button"
                  onClick={() => removeFile(f.name)}
                  style={{ marginLeft: 8, border: "1px solid #ddd", borderRadius: 6, padding: "2px 8px" }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        disabled={isSubmitting || files.length === 0}
        onClick={submit}
        style={{
          background: isSubmitting || files.length === 0 ? "#999" : "#111",
          color: "white",
          border: 0,
          padding: "10px 16px",
          borderRadius: 8,
          cursor: isSubmitting || files.length === 0 ? "not-allowed" : "pointer"
        }}
      >
        {isSubmitting ? "Processing?" : "Process and Export"}
      </button>

      {message && <p style={{ marginTop: 12 }}>{message}</p>}

      {results && results.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Results</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr>
                  {[
                    "File",
                    "Full Name",
                    "Email",
                    "Phone",
                    "Years Exp",
                    "Current Role",
                    "Top Skills",
                    "Match Score",
                    "Summary",
                    "Match Summary",
                    "Sheet Row",
                    "Error"
                  ].map((h) => (
                    <th key={h} style={{ borderBottom: "1px solid #ddd", textAlign: "left", padding: 8 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((r, idx) => (
                  <tr key={idx}>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.fileName}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.fullName || ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.email || ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.phone || ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.yearsExperience ?? ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.currentRole || ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.topSkills?.join(", ") || ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.matchScore ?? ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8, maxWidth: 360, whiteSpace: "pre-wrap" }}>
                      {r.summary || ""}
                    </td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8, maxWidth: 360, whiteSpace: "pre-wrap" }}>
                      {r.matchSummary || ""}
                    </td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.sheetRowNumber ?? ""}</td>
                    <td style={{ borderBottom: "1px solid #eee", padding: 8, color: "#b00" }}>{r.error || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
