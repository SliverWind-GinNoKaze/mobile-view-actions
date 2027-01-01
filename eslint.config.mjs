import obsidianmd from "eslint-plugin-obsidianmd";
export default [
  { ignores: ["main.js", "dist/**"] },
  ...obsidianmd.configs.recommended,
  {
    files: ["src/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.type=MemberExpression][callee.property.name=createElement]",
          message: "Use createEl() for detached elements or parent.createEl() for children.",
        },
      ],
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["eslint.config.*"] },
      },
    },
  },
];
