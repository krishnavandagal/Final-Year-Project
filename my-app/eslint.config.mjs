import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Enforce Clean Architecture layer dependency boundaries (dependencies point inward).
  {
    files: ["src/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/application/*",
                "@/infrastructure/*",
                "@/presentation/*",
                "@/app/*",
                "@/composition/*",
                "**/application/**",
                "**/infrastructure/**",
                "**/presentation/**",
                "**/app/**",
                "**/composition/**",
              ],
              message: "Domain layer must not depend on outer layers.",
            },
            {
              group: ["next", "next/*", "react", "react-dom", "@prisma/*", "prisma"],
              message: "Domain layer must remain independent of external frameworks and databases.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/application/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/infrastructure/*",
                "@/presentation/*",
                "@/app/*",
                "@/composition/*",
                "**/infrastructure/**",
                "**/presentation/**",
                "**/app/**",
                "**/composition/**",
              ],
              message: "Application layer must depend only on Domain abstractions and inner helpers.",
            },
            {
              group: ["next", "next/*", "react", "react-dom", "@prisma/*", "prisma"],
              message: "Application layer must not depend on UI or database frameworks.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/infrastructure/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/presentation/*",
                "@/app/*",
                "**/presentation/**",
                "**/app/**",
              ],
              message: "Infrastructure layer must not depend on Presentation or App routing layers.",
            },
            {
              group: ["react", "react-dom"],
              message: "Infrastructure layer must not depend on React UI libraries.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/presentation/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/infrastructure/*",
                "**/infrastructure/**",
                "@prisma/*",
                "prisma",
              ],
              message: "Presentation layer must not directly access Infrastructure or the database.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/infrastructure/*",
                "**/infrastructure/**",
                "@prisma/*",
                "prisma",
              ],
              message: "App routes and pages must use Composition/Application rather than accessing Infrastructure or the database directly.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
