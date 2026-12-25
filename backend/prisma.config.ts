import { defineConfig } from "prisma/config";
import { DATABASE_URL } from "./src/app.constants.js";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: DATABASE_URL },
});
