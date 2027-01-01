import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { after, test } from "node:test";

const root = resolve(import.meta.dirname, "..");
mkdirSync(join(root, ".tmp"), { recursive: true });
const directories = [];

after(() => directories.forEach(directory => rmSync(directory, { recursive: true })));

/** Returns the codes of the rules which report something in the given file */
const lint = (name, code) => {
    const directory = mkdtempSync(join(root, ".tmp/"));
    directories.push(directory);
    writeFileSync(
        join(directory, "oxlint.config.ts"),
        `import { ${name} } from "../../index.js";\nexport default { extends: [${name}], options: { typeAware: true } };\n`
    );
    writeFileSync(
        join(directory, "tsconfig.json"),
        '{ "compilerOptions": { "jsx": "react-jsx" }, "include": ["*.tsx"] }'
    );
    writeFileSync(join(directory, "file.tsx"), code);

    const { stdout, stderr } = spawnSync(
        join(root, "node_modules/.bin/oxlint"),
        ["-c", "oxlint.config.ts", "-f", "json", "file.tsx"],
        { cwd: directory, encoding: "utf8" }
    );

    assert.ok(stdout.startsWith("{"), stdout + stderr);

    return JSON.parse(stdout).diagnostics.map(diagnostic => diagnostic.code);
};

const reports = (codes, rule) =>
    assert.ok(
        codes.some(code => code.endsWith(`(${rule})`)),
        `${rule} missing in ${codes}`
    );

const TYPESCRIPT = `
export const load = async (value: any) => value;
load(1);
export const check = (value: number) => {
    if (value) return 1;
    return 0;
};
`;

const REACT = `
import { useEffect, useState } from "react";

export const List = ({ list }: { list: string[] }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        setCount(list.length);
    }, []);
    if (count) useState(1);
    return (
        <div>
            {list.map((item, index) => (
                <img key={index} src={item} alt={"x"} />
            ))}
        </div>
    );
};
`;

test("checks TypeScript, also with type information", () => {
    const codes = lint("base", TYPESCRIPT);

    ["no-explicit-any", "no-floating-promises", "curly"].forEach(rule => reports(codes, rule));
});

test("checks React", () => {
    const codes = lint("react", REACT);

    [
        "rules-of-hooks",
        "exhaustive-deps",
        "set-state-in-effect",
        "no-array-index-key",
        "jsx-curly-brace-presence",
    ].forEach(rule => reports(codes, rule));
});

test("checks Next.js", () => {
    reports(lint("next", REACT), "no-img-element");
});

test("leaves unused code to TypeScript", () => {
    assert.deepEqual(lint("base", "const unused = 1;\nexport {};\n"), []);
});
