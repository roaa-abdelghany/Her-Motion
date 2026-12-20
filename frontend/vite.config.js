import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep the charting library in its own chunk so it downloads only with Dashboard.
        manualChunks(id) {
          if (
            id.includes('node_modules') &&
            /[\\/]node_modules[\\/](recharts|victory-vendor|react-smooth|recharts-scale|d3-[^\\/]+|internmap|delaunator|robust-predicates)[\\/]/.test(
              id
            )
          ) {
            return 'charts';
          }
          return undefined;
        },
      },
    },
  },
});
