import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    envFile: '.env.test',
    fileParallelism:false,
   pool: 'forks',
   poolOption: {
    forks: {
        singleFork:true,
    },
   },
  },
});