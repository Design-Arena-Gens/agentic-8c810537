import { NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parse";
import { summarizeResume } from "@/lib/summarize";
import { appendRowsToSheet } from "@/lib/sheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ApiResultRow = {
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

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const jobDescription = String(form.get("jobDescription") || "");
    const files = form.getAll("files") as File[];
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }
    if (files.length > 100) {
      return NextResponse.json({ error: "Maximum 100 files allowed" }, { status: 400 });
    }

    const results: ApiResultRow[] = [];
    for (const file of files) {
      const name = file.name || "file";
      try {
        const ab = await file.arrayBuffer();
        const buffer = Buffer.from(ab);
        const parsed = await parseResumeFile({ name, type: file.type, buffer });
        const summary = await summarizeResume(parsed.text, jobDescription);
        results.push({
          fileName: name,
          ...summary
        });
      } catch (err: any) {
        results.push({
          fileName: name,
          error: err?.message || "Failed to process file"
        });
      }
    }

    // Write to Google Sheets if configured
    let sheetUrl: string | null = null;
    let firstRowNumber: number | null = null;
    try {
      const nowIso = new Date().toISOString();
      const rows = results.map((r) => [
        nowIso,
        r.fileName,
        r.fullName || "",
        r.email || "",
        r.phone || "",
        r.yearsExperience ?? "",
        r.currentRole || "",
        (r.topSkills || []).join(", "),
        r.matchScore ?? "",
        r.summary || "",
        r.matchSummary || ""
      ]);
      const appended = await appendRowsToSheet(rows);
      if (appended) {
        sheetUrl = appended.sheetUrl;
        firstRowNumber = appended.firstRowNumber;
        // Annotate row numbers
        for (let i = 0; i < results.length; i++) {
          results[i].sheetRowNumber = firstRowNumber + i;
        }
      }
    } catch {
      // ignore sheet errors, still return results
    }

    return NextResponse.json({
      results,
      sheetUrl
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Unexpected server error" }, { status: 500 });
  }
}

