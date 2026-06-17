module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@react-native-async-storage/async-storage$':
      '<rootDir>/__mocks__/@react-native-async-storage/async-storage.js',
    '^expo-crypto$': '<rootDir>/__mocks__/expo-crypto.js',
  },
  testMatch: ['**/__tests__/**/*.test.ts'],
};
