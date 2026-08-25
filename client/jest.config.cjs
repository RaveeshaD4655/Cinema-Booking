module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/client_node_modules/'],
  modulePathIgnorePatterns: ['<rootDir>/client_node_modules/'],
};
