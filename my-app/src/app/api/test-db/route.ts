import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query<{ now: Date; db: string }>(
      "SELECT NOW() AS now, current_database() AS db"
    );

    return NextResponse.json({
      success: true,
      message: "Supabase PostgreSQL connected successfully!",
      database: result.rows[0].db,
      time: result.rows[0].now,
    });
  } catch (error) {
    const err = error as { code?: string; message?: string };
    console.error("Database connection error:", err.code ?? "UNKNOWN", err.message ?? error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        code: err.code ?? "CONNECTION_ERROR",
      },
      { status: 500 }
    );
  }
}
