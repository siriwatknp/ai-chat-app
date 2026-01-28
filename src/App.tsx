import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";

export default function App() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper sx={{ maxWidth: 500, p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Phase 1: Basic Setup
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Follow these steps to complete the setup:
        </Typography>

        <Box component="ol" sx={{ pl: 2, "& li": { mb: 2 } }}>
          <li>
            <Typography variant="body2" fontWeight={500}>
              Add AI elements
            </Typography>
            <Box
              component="code"
              sx={{
                display: "block",
                bgcolor: "grey.900",
                color: "grey.100",
                p: 1,
                borderRadius: 1,
                fontSize: 12,
                mt: 0.5,
              }}
            >
              npx shadcn@latest add https://www.mui-treasury.com/r/ai-elements.json
            </Box>
          </li>

          <li>
            <Typography variant="body2" fontWeight={500}>
              Add Firebase chat transport
            </Typography>
            <Box
              component="code"
              sx={{
                display: "block",
                bgcolor: "grey.900",
                color: "grey.100",
                p: 1,
                borderRadius: 1,
                fontSize: 12,
                mt: 0.5,
              }}
            >
              npx shadcn@latest add
              https://www.mui-treasury.com/r/firebase-chat-transport.json
            </Box>
          </li>

          <li>
            <Typography variant="body2" fontWeight={500}>
              Add text chat template & copy to App.tsx
            </Typography>
            <Box
              component="code"
              sx={{
                display: "block",
                bgcolor: "grey.900",
                color: "grey.100",
                p: 1,
                borderRadius: 1,
                fontSize: 12,
                mt: 0.5,
              }}
            >
              npx shadcn@latest add
              https://www.mui-treasury.com/r/firebase-generate-text.json
            </Box>
          </li>

          <li>
            <Typography variant="body2" fontWeight={500}>
              Set Firebase config in .env
            </Typography>
            <Box
              component="code"
              sx={{
                display: "block",
                bgcolor: "grey.900",
                color: "grey.100",
                p: 1,
                borderRadius: 1,
                fontSize: 12,
                mt: 0.5,
              }}
            >
              VITE_FIREBASE_CONFIG='&#123;"apiKey":"...", ...&#125;'
            </Box>
          </li>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          See README.md for full details.
        </Typography>
      </Paper>
    </Box>
  );
}
