import obsidianmd from "eslint-plugin-obsidianmd";
export default [
  { ignores: ["main.js", "dist/**"] },
  ...obsidianmd.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["eslint.config.*"] },
      },
    },
  },
];
