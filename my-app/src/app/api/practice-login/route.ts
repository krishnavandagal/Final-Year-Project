
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(request: NextRequest) {

    try {

        // STEP 1: Receive data from frontend
        const body = await request.json();

        const { email, password } = body;

        // STEP 2: Validate input
        if (!email || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email and password are required."
                },
                { status: 400 }
            );
        }

        // STEP 3: Find employee in PostgreSQL
        const result = await pool.query(
            `SELECT
                u.user_id,
                u.employee_id,
                u.full_name,
                u.email,
                u.password_hash,
                u.is_active,
                r.role_name,
                d.department_name
             FROM users u
             LEFT JOIN roles r
                ON u.role_id = r.role_id
             LEFT JOIN departments d
                ON u.department_id = d.department_id
             WHERE LOWER(u.email) = LOWER($1)
             LIMIT 1`,
            [email.trim()]
        );

        // STEP 4: Check whether employee exists
        if (result.rows.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password."
                },
                { status: 401 }
            );
        }

        const user = result.rows[0];

        // STEP 5: Compare entered password with database password
        if (user.password_hash !== password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password."
                },
                { status: 401 }
            );
        }

        // STEP 6: Check whether employee account is active
        if (!user.is_active) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account is inactive."
                },
                { status: 403 }
            );
        }

        // STEP 7: Send successful response
        return NextResponse.json(
            {
                success: true,
                message: "Login successful!",

                user: {
                    userId: user.user_id,
                    employeeId: user.employee_id,
                    fullName: user.full_name,
                    email: user.email,
                    role: user.role_name,
                    department: user.department_name
                }
            },
            { status: 200 }
        );

    } catch (error) {

        // STEP 8: Handle unexpected errors
        console.error("Practice login API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong. Please try again."
            },
            { status: 500 }
        );
    }
}
