import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
    try {
        const result = await pool.query(
            "SELECT * FROM patients ORDER BY patient_id ASC"
        );

        return NextResponse.json({
            success: true,
            count: result.rows.length,
            patients: result.rows,
        });

    } catch (error) {
        console.error("Error fetching patients:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch patients",
            },
            { status: 500 }
        );
    }
}