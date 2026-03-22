import { listAllConnections } from "@/app/actions/connections";
import {
  connectionsToSheetRows,
  sortConnectionsByRolesThenName,
} from "@/lib/export-connections";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const format = request.nextUrl.searchParams.get("format")?.toLowerCase();
  if (format !== "xlsx" && format !== "pdf") {
    return new NextResponse("Use ?format=xlsx or ?format=pdf", { status: 400 });
  }

  const connections = await listAllConnections();
  const sorted = sortConnectionsByRolesThenName(connections);
  const rows = connectionsToSheetRows(sorted);

  const stamp = new Date().toISOString().slice(0, 10);
  const basename = `debriefer-rolodex-${stamp}`;

  if (format === "xlsx") {
    const XLSX = await import("xlsx");
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [
      { wch: 26 },
      { wch: 24 },
      { wch: 40 },
      { wch: 28 },
      { wch: 16 },
      { wch: 32 },
      { wch: 32 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, "Connections");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${basename}.xlsx"`,
      },
    });
  }

  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  doc.setFontSize(14);
  doc.text("Debriefer — Rolodex", 14, 16);
  doc.setFontSize(9);
  doc.text(
    `Exported ${stamp} · ${sorted.length} contact(s) · sorted by role tags, then name`,
    14,
    22
  );

  autoTable(doc, {
    startY: 26,
    head: [rows[0]],
    body: rows.slice(1),
    styles: { fontSize: 7, cellPadding: 1.2, overflow: "linebreak" },
    headStyles: { fillColor: [35, 38, 48], textColor: 255 },
    margin: { left: 10, right: 10 },
  });

  const out = doc.output("arraybuffer");
  const buf = out instanceof ArrayBuffer ? new Uint8Array(out) : new Uint8Array();

  return new NextResponse(buf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${basename}.pdf"`,
    },
  });
}
