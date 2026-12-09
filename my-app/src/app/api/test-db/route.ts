
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
    console.log("Password loaded:",
        typeof process.env.DB_PASSWORD === "string"
    );
    try {
        const result = await pool.query("SELECT NOW()");

        return NextResponse.json({
            success: true,
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].now,
        });
    } catch (error) {
        console.error("Database connection error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Database connection failed",
            },
            { status: 500 }
        );
    }
}
