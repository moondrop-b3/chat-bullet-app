module.exports = {
  ignorePatterns: ["chat-bullet-web/", "out/", "dist/"],
  extends: [
    "@electron-toolkit/eslint-config-ts/recommended",
    "plugin:vue/vue3-recommended",
    "@electron-toolkit/eslint-config-prettier",
  ],
  parser: "vue-eslint-parser",
  parserOptions: {
    parser: "@typescript-eslint/parser",
    ecmaVersion: 2021,
    sourceType: "module",
  },
  rules: {
    "vue/require-default-prop": "off",
    "vue/multi-word-component-names": "off",
    "vue/max-attributes-per-line": "off",
    "vue/singleline-html-element-content-newline": "off",
    "vue/first-attribute-linebreak": "off",
    "vue/html-closing-bracket-newline": ["error", { singleline: "never", multiline: "always" }],
    "@typescript-eslint/no-explicit-any": "error",
    eqeqeq: ["error", "always"],
    "@typescript-eslint/consistent-type-imports": [
      "error",
      { prefer: "type-imports", disallowTypeAnnotations: false },
    ],
    curly: ["error", "all"],
    "@typescript-eslint/no-unnecessary-type-assertion": "error",
    "no-magic-numbers": [
      "error",
      { ignore: [0, 1, -1], ignoreArrayIndexes: true, enforceConst: true },
    ],
    "@typescript-eslint/explicit-function-return-type": "off",
  },
};
