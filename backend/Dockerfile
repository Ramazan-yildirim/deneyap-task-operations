# Bu Dockerfile'ın build context'i REPO KÖKÜ olmalıdır (npm workspaces nedeniyle):
#   docker build -f backend/Dockerfile .
# docker-compose.yml bunu otomatik olarak doğru şekilde çağırır.
#
# NOT: Stage isimleri "backend_" önekiyle benzersiz tutulur — frontend/Dockerfile ile aynı
# isimde stage'ler (örn. "base", "build") kullanılırsa, `docker compose build` bunları bake
# ile birlikte derlerken katman/isim çakışması yaşayabiliyor (bir imajın içine diğerinin
# dosyaları sızabiliyor).

FROM node:22-alpine AS backend_base
WORKDIR /app

FROM backend_base AS backend_deps
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
# --ignore-scripts: kök package.json'daki postinstall (shared-types build) bu aşamada henüz
# kaynak kodu kopyalanmadığı için çalışamaz; build aşamasında açıkça tekrar çalıştırılıyor.
RUN npm ci --ignore-scripts

FROM backend_deps AS backend_build
COPY packages/shared-types packages/shared-types
COPY backend backend
RUN npm run build --workspace=packages/shared-types
RUN npm run prisma:generate --workspace=backend
RUN npm run build --workspace=backend

FROM backend_base AS backend_runtime
ENV NODE_ENV=production
COPY --from=backend_build /app/node_modules ./node_modules
COPY --from=backend_build /app/package.json ./package.json
COPY --from=backend_build /app/packages/shared-types ./packages/shared-types
COPY --from=backend_build /app/backend/dist ./backend/dist
COPY --from=backend_build /app/backend/prisma ./backend/prisma
COPY --from=backend_build /app/backend/prisma.config.ts ./backend/prisma.config.ts
COPY --from=backend_build /app/backend/tsconfig.json ./backend/tsconfig.json
COPY --from=backend_build /app/backend/tsconfig.build.json ./backend/tsconfig.build.json
COPY --from=backend_build /app/backend/package.json ./backend/package.json

WORKDIR /app/backend
EXPOSE 3001

# Kapsayıcı her başladığında schema'yı DB ile senkronize eder, sonra sunucuyu başlatır.
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node dist/main.js"]
