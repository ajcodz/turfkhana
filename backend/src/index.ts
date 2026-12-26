import app from "./app";
import dotenv from "dotenv";

dotenv.config({ path: [".env.local", ".env"] }); // .env.local (local Supabase) wins if present

const PORT: number = parseInt(process.env.PORT as string) || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
