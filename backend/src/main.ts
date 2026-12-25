import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import compression from "compression";
import helmet from "helmet";
import { AppModule } from "./app.module.js";

const app = await NestFactory.create<NestExpressApplication>(AppModule);

// NOTE: cors stays off, so other websites cannot use the api. the browser only talks to the frontend, which passes calls on
app.use(helmet());
app.use(compression());

app.setGlobalPrefix("api");
app.useBodyParser("json", { limit: "10mb" });
app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
app.enableShutdownHooks();

const openApiConfig = new DocumentBuilder().setTitle("Markdown and screenshot editor").build();
SwaggerModule.setup("api/openapi", app, SwaggerModule.createDocument(app, openApiConfig));

await app.listen(4000);
