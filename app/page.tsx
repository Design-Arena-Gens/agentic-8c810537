import Upload from "@/components/Upload";

export default function Page() {
  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "32px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
        CV Summarizer & Google Sheets Export
      </h1>
      <p style={{ color: "#444", marginBottom: 24 }}>
        Upload up to 100 CVs (PDF/DOCX/TXT), optionally add a job description, and generate concise matched summaries logged to Google Sheets.
      </p>
      <Upload />
    </main>
  );
}

