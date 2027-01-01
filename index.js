// Unused code is reported by TypeScript (`noUnusedLocals` in @caidant/ts-config), not a second time here

/** @type {import("oxlint").OxlintConfig} */
export const base = {
    plugins: ["eslint", "typescript", "unicorn", "oxc"],
    categories: { correctness: "error" },
    rules: {
        "eslint/curly": "error",
        "eslint/no-unused-vars": "off",
        "typescript/consistent-type-imports": "error",
        "typescript/no-explicit-any": "error",
        "typescript/no-floating-promises": "error",
    },
};

/** @type {import("oxlint").OxlintConfig} */
export const react = {
    ...base,
    plugins: [...base.plugins, "react"],
    rules: {
        ...base.rules,
        "react/rules-of-hooks": "error",
        "react/exhaustive-deps": "error",
        "react/set-state-in-effect": "error",
        "react/no-array-index-key": "error",
        "react/jsx-curly-brace-presence": ["error", { props: "never", children: "never" }],
    },
};

/** @type {import("oxlint").OxlintConfig} */
export const next = {
    ...react,
    plugins: [...react.plugins, "nextjs"],
};
