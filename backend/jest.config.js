/** @type {import('jest').Config} */
module.exports = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: ".",
  roots: ["<rootDir>/src"],
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      // 151002: "node16" module kind normalde isolatedModules gerektirir; testler tek
      // dosya bazında derlense de proje genelinde buna ihtiyacımız yok, sadece bu uyarıyı
      // susturuyoruz.
      { diagnostics: { ignoreCodes: [151002] } },
    ],
  },
  collectCoverageFrom: ["src/**/*.(t|j)s", "!src/**/*.spec.ts", "!src/main.ts"],
  coverageDirectory: "./coverage",
  testEnvironment: "node",
};
