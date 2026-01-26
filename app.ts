import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import { prisma } from "./src/lib/prisma.lib";
import { authRouter } from "./src/routes/auth.routes";
import { userRouter } from "./src/routes/user.routes";
import { roleRouter } from "./src/routes/role.routes";
import { permissionRouter } from "./src/routes/permission.routes";
import { assignmentRouter } from "./src/routes/assignment.routes";
import { errorHandler } from "./src/middleware/errorHandler.middleware";
import { swaggerSpec } from "./src/config/swagger.config";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/roles", roleRouter);
app.use("/api/permissions", permissionRouter);
app.use("/api/assignments", assignmentRouter);

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
prisma.$connect()
    .then(() => {
        console.log("🚀 Connected to the database");
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`api doc is available at: http://localhost:${PORT}/api-docs`);
            
        });
    }).catch((error) => {
        console.error("❌ Failed to connect to the database:", error);
        process.exit(1);
    });